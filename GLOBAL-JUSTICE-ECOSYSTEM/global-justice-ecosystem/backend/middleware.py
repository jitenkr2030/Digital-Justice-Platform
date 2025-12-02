#!/usr/bin/env python3
"""
Security Middleware for Global Justice Ecosystem
Provides rate limiting, security headers, and input validation
Author: MiniMax Agent
"""

import time
import logging
import hashlib
from typing import Optional, Dict, Any
from fastapi import Request, Response, HTTPException
from fastapi.middleware.base import BaseHTTPMiddleware
from starlette.middleware.base import RequestResponseEndpoint
from starlette.responses import JSONResponse
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from slowapi.middleware import SlowAPIMiddleware
import redis
import json

from config import settings, SecurityConstants

# Configure logger
logger = logging.getLogger(__name__)

class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    """Add security headers to all responses"""
    
    async def dispatch(
        self, request: Request, call_next: RequestResponseEndpoint
    ) -> Response:
        start_time = time.time()
        
        response = await call_next(request)
        
        # Add security headers
        response.headers["X-Frame-Options"] = settings.X_FRAME_OPTIONS
        response.headers["X-Content-Type-Options"] = settings.X_CONTENT_TYPE_OPTIONS
        response.headers["X-XSS-Protection"] = settings.X_XSS_PROTECTION
        response.headers["Strict-Transport-Security"] = settings.STRICT_TRANSPORT_SECURITY
        response.headers["Content-Security-Policy"] = settings.CONTENT_SECURITY_POLICY
        
        # Remove server header to prevent information disclosure
        response.headers.pop("server", None)
        
        # Add request processing time
        process_time = time.time() - start_time
        response.headers["X-Process-Time"] = str(process_time)
        
        return response

class RateLimitMiddleware(BaseHTTPMiddleware):
    """Rate limiting middleware for API endpoints"""
    
    def __init__(self, app, default_limit_per_minute: int = None):
        super().__init__(app)
        self.redis_client = None
        self.default_limit_per_minute = default_limit_per_minute or SecurityConstants.RATE_LIMIT_PER_MINUTE
        self._init_redis()
    
    def _init_redis(self):
        """Initialize Redis connection for rate limiting"""
        try:
            self.redis_client = redis.from_url(settings.REDIS_URL)
            self.redis_client.ping()
            logger.info("Redis connection established for rate limiting")
        except Exception as e:
            logger.warning(f"Could not connect to Redis: {e}. Rate limiting will use in-memory storage.")
            self.redis_client = None
    
    async def dispatch(
        self, request: Request, call_next: RequestResponseEndpoint
    ) -> Response:
        # Skip rate limiting for health checks and docs
        if request.url.path in ["/health", "/api/health", "/api/docs", "/api/redoc"]:
            return await call_next(request)
        
        # Get client IP
        client_ip = self._get_client_ip(request)
        
        # Apply rate limiting
        if not await self._check_rate_limit(client_ip, request.url.path):
            raise HTTPException(
                status_code=429,
                detail="Rate limit exceeded. Too many requests.",
                headers={"Retry-After": "60"}
            )
        
        return await call_next(request)
    
    def _get_client_ip(self, request: Request) -> str:
        """Get real client IP considering proxy headers"""
        # Check for forwarded headers (for reverse proxy)
        if "x-forwarded-for" in request.headers:
            return request.headers["x-forwarded-for"].split(",")[0].strip()
        elif "x-real-ip" in request.headers:
            return request.headers["x-real-ip"]
        else:
            return request.client.host if request.client else "unknown"
    
    async def _check_rate_limit(self, client_ip: str, path: str) -> bool:
        """Check if request is within rate limits"""
        current_time = int(time.time())
        window_size = 60  # 1 minute window
        
        if self.redis_client:
            # Use Redis for rate limiting
            key = f"rate_limit:{client_ip}:{current_time // window_size}"
            try:
                current_requests = self.redis_client.get(key)
                if current_requests is None:
                    current_requests = 0
                else:
                    current_requests = int(current_requests)
                
                if current_requests >= self.default_limit_per_minute:
                    logger.warning(f"Rate limit exceeded for {client_ip} at {path}")
                    return False
                
                self.redis_client.incr(key)
                self.redis_client.expire(key, window_size)
                return True
            except Exception as e:
                logger.error(f"Redis rate limiting error: {e}")
                # Fall back to in-memory limiting
                return self._fallback_rate_limit(client_ip, current_time)
        else:
            return self._fallback_rate_limit(client_ip, current_time)
    
    def _fallback_rate_limit(self, client_ip: str, current_time: int) -> bool:
        """Fallback rate limiting using in-memory storage"""
        if not hasattr(self, '_rate_store'):
            self._rate_store = {}
        
        key = f"{client_ip}:{current_time // 60}"
        current_requests = self._rate_store.get(key, 0)
        
        if current_requests >= self.default_limit_per_minute:
            logger.warning(f"Rate limit exceeded for {client_ip} (fallback)")
            return False
        
        self._rate_store[key] = current_requests + 1
        
        # Clean old entries (simple cleanup)
        current_minute = current_time // 60
        keys_to_remove = [k for k in self._rate_store.keys() if int(k.split(':')[-1]) < current_minute - 1]
        for key in keys_to_remove:
            del self._rate_store[key]
        
        return True

class InputValidationMiddleware(BaseHTTPMiddleware):
    """Input validation and sanitization middleware"""
    
    async def dispatch(
        self, request: Request, call_next: RequestResponseEndpoint
    ) -> Response:
        # Basic input validation
        if request.method in ["POST", "PUT", "PATCH"]:
            # Check for common injection patterns in URL
            if self._contains_malicious_pattern(request.url.path):
                logger.warning(f"Potentially malicious pattern detected: {request.url.path}")
                raise HTTPException(status_code=400, detail="Invalid request pattern detected")
            
            # Check content length
            if "content-length" in request.headers:
                try:
                    content_length = int(request.headers["content-length"])
                    max_content_length = SecurityConstants.MAX_FILE_SIZE * 2  # 2x max file size
                    if content_length > max_content_length:
                        raise HTTPException(status_code=413, detail="Request payload too large")
                except (ValueError, TypeError):
                    pass
        
        return await call_next(request)
    
    def _contains_malicious_pattern(self, text: str) -> bool:
        """Check if text contains potentially malicious patterns"""
        malicious_patterns = [
            r"javascript:",
            r"vbscript:",
            r"data:text/html",
            r"<script",
            r"</script>",
            r"../",  # Directory traversal
            r"..\\\\",  # Directory traversal Windows
            r"eval\(",
            r"exec\(",
            r"system\(",
            r"shell_exec",
            r"php:",
            r"sql:",
            r"javascript",
            r"onload=",
            r"onerror=",
            r"onclick=",
            r"<iframe",
            r"<object",
            r"<embed",
            r"<form",
        ]
        
        text_lower = text.lower()
        for pattern in malicious_patterns:
            if pattern.lower() in text_lower:
                return True
        
        return False

class AuthenticationMiddleware(BaseHTTPMiddleware):
    """Authentication and authorization middleware"""
    
    def __init__(self, app, public_paths: list = None):
        super().__init__(app)
        self.public_paths = public_paths or [
            "/api/auth/login",
            "/api/auth/register", 
            "/api/auth/refresh",
            "/api/health",
            "/api/docs",
            "/api/redoc"
        ]
        # Store login attempts in memory (use Redis in production)
        self.login_attempts = {}
    
    async def dispatch(
        self, request: Request, call_next: RequestResponseEndpoint
    ) -> Response:
        # Skip authentication for public paths
        if request.url.path in self.public_paths:
            return await call_next(request)
        
        # Check if authentication is required
        if request.url.path.startswith("/api/"):
            # Extract user from authorization header
            auth_header = request.headers.get("authorization")
            if not auth_header or not auth_header.startswith("Bearer "):
                return JSONResponse(
                    status_code=401,
                    content={"detail": "Authorization header required"},
                    headers={"WWW-Authenticate": "Bearer"}
                )
            
            # Note: The actual token validation is done in the authentication dependency
            # This middleware just ensures the header is present
        
        return await call_next(request)

class RequestLoggingMiddleware(BaseHTTPMiddleware):
    """Log all API requests for security monitoring"""
    
    async def dispatch(
        self, request: Request, call_next: RequestResponseEndpoint
    ) -> Response:
        start_time = time.time()
        
        # Log request
        client_ip = self._get_client_ip(request)
        method = request.method
        path = request.url.path
        
        logger.info(f"Request: {client_ip} {method} {path}")
        
        try:
            response = await call_next(request)
            process_time = time.time() - start_time
            
            # Log response
            status_code = response.status_code
            log_level = "WARNING" if status_code >= 400 else "INFO"
            
            getattr(logger, log_level.lower())(
                f"Response: {method} {path} {status_code} - {process_time:.3f}s"
            )
            
            return response
        except Exception as e:
            process_time = time.time() - start_time
            logger.error(f"Request failed: {method} {path} - {str(e)} - {process_time:.3f}s")
            raise
    
    def _get_client_ip(self, request: Request) -> str:
        """Get real client IP"""
        if "x-forwarded-for" in request.headers:
            return request.headers["x-forwarded-for"].split(",")[0].strip()
        elif "x-real-ip" in request.headers:
            return request.headers["x-real-ip"]
        else:
            return request.client.host if request.client else "unknown"

def setup_security_middleware(app):
    """Set up all security middleware"""
    
    # Add security headers
    app.add_middleware(SecurityHeadersMiddleware)
    
    # Add rate limiting
    app.add_middleware(RateLimitMiddleware)
    
    # Add input validation
    app.add_middleware(InputValidationMiddleware)
    
    # Add authentication middleware
    app.add_middleware(AuthenticationMiddleware)
    
    # Add request logging
    app.add_middleware(RequestLoggingMiddleware)

def sanitize_input(text: str) -> str:
    """Basic input sanitization"""
    if not isinstance(text, str):
        return str(text)
    
    # Remove potentially dangerous characters
    dangerous_chars = ['<', '>', '"', "'", '&', '%', '$', '#', '@', '!']
    for char in dangerous_chars:
        text = text.replace(char, '')
    
    return text.strip()

def validate_email(email: str) -> tuple[bool, str]:
    """Validate email format"""
    import re
    
    # Basic email regex
    email_pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    
    if not re.match(email_pattern, email):
        return False, "Invalid email format"
    
    # Check length
    if len(email) > 254:
        return False, "Email too long"
    
    return True, ""

class SecurityLogger:
    """Security event logging"""
    
    @staticmethod
    def log_login_attempt(username: str, ip_address: str, success: bool):
        """Log login attempts"""
        status = "SUCCESS" if success else "FAILED"
        logger.warning(f"LOGIN {status}: {username} from {ip_address}")
        
        if not success:
            # Track failed attempts
            key = f"login_failed:{ip_address}"
            # In production, use Redis with expiration
            SecurityLogger._increment_counter(key)
    
    @staticmethod
    def log_security_event(event_type: str, details: dict, ip_address: str = None):
        """Log security events"""
        event_data = {
            "event_type": event_type,
            "details": details,
            "timestamp": time.time(),
            "ip_address": ip_address
        }
        
        logger.critical(f"SECURITY EVENT: {event_type} - {json.dumps(event_data)}")
    
    @staticmethod
    def _increment_counter(key: str):
        """Increment counter (use Redis in production)"""
        # Simple in-memory counter for development
        if not hasattr(SecurityLogger, '_counters'):
            SecurityLogger._counters = {}
        
        SecurityLogger._counters[key] = SecurityLogger._counters.get(key, 0) + 1

# Export functions and classes
__all__ = [
    'SecurityHeadersMiddleware',
    'RateLimitMiddleware', 
    'InputValidationMiddleware',
    'AuthenticationMiddleware',
    'RequestLoggingMiddleware',
    'setup_security_middleware',
    'sanitize_input',
    'validate_email',
    'SecurityLogger'
]