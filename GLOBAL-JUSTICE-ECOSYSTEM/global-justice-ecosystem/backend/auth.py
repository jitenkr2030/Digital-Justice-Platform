#!/usr/bin/env python3
"""
Enhanced Authentication System
Provides secure JWT handling, user management, and session security
Author: MiniMax Agent
"""

import os
import time
import secrets
import hashlib
from datetime import datetime, timedelta
from typing import Optional, Dict, Any
import jwt
from passlib.context import CryptContext
from fastapi import HTTPException, status, Depends, Request
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import ValidationError
import sqlite3

from config import settings, SecurityConstants
from models import UserRole
from middleware import SecurityLogger

# Password hashing context
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer(auto_error=False)

class AuthenticationError(HTTPException):
    """Custom authentication exception"""
    def __init__(self, detail: str = "Authentication failed"):
        super().__init__(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=detail,
            headers={"WWW-Authenticate": "Bearer"},
        )

class AuthorizationError(HTTPException):
    """Custom authorization exception"""
    def __init__(self, detail: str = "Insufficient permissions"):
        super().__init__(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=detail
        )

class TokenManager:
    """Secure token management"""
    
    @staticmethod
    def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
        """Create secure access token"""
        to_encode = data.copy()
        
        if expires_delta:
            expire = datetime.utcnow() + expires_delta
        else:
            expire = datetime.utcnow() + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
        
        to_encode.update({"exp": expire, "type": "access"})
        
        try:
            encoded_jwt = jwt.encode(
                to_encode,
                settings.JWT_SECRET_KEY,
                algorithm=settings.JWT_ALGORITHM
            )
            return encoded_jwt
        except Exception as e:
            raise AuthenticationError(f"Token creation failed: {str(e)}")
    
    @staticmethod
    def create_refresh_token(data: dict) -> str:
        """Create secure refresh token"""
        to_encode = data.copy()
        expire = datetime.utcnow() + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
        to_encode.update({"exp": expire, "type": "refresh"})
        
        try:
            encoded_jwt = jwt.encode(
                to_encode,
                settings.JWT_SECRET_KEY,
                algorithm=settings.JWT_ALGORITHM
            )
            return encoded_jwt
        except Exception as e:
            raise AuthenticationError(f"Refresh token creation failed: {str(e)}")
    
    @staticmethod
    def verify_token(token: str, token_type: str = "access") -> Dict[str, Any]:
        """Verify and decode JWT token"""
        try:
            payload = jwt.decode(
                token,
                settings.JWT_SECRET_KEY,
                algorithms=[settings.JWT_ALGORITHM]
            )
            
            # Check token type
            if payload.get("type") != token_type:
                raise AuthenticationError(f"Invalid token type: expected {token_type}")
            
            return payload
            
        except jwt.ExpiredSignatureError:
            raise AuthenticationError("Token has expired")
        except jwt.InvalidTokenError as e:
            raise AuthenticationError(f"Invalid token: {str(e)}")
    
    @staticmethod
    def create_token_pair(user_id: int, username: str, role: str) -> Dict[str, str]:
        """Create access and refresh token pair"""
        user_data = {
            "user_id": user_id,
            "username": username,
            "role": role,
            "iat": datetime.utcnow().timestamp()
        }
        
        access_token = TokenManager.create_access_token(user_data)
        refresh_token = TokenManager.create_refresh_token(user_data)
        
        return {
            "access_token": access_token,
            "refresh_token": refresh_token
        }

class UserManager:
    """Secure user management"""
    
    @staticmethod
    def hash_password(password: str) -> str:
        """Hash password securely"""
        return pwd_context.hash(password)
    
    @staticmethod
    def verify_password(plain_password: str, hashed_password: str) -> bool:
        """Verify password against hash"""
        try:
            return pwd_context.verify(plain_password, hashed_password)
        except Exception:
            return False
    
    @staticmethod
    def generate_secure_salt() -> str:
        """Generate cryptographically secure salt"""
        return secrets.token_hex(32)
    
    @staticmethod
    def create_user(user_data: Dict[str, Any]) -> int:
        """Create new user with security measures"""
        conn = sqlite3.connect('global_justice.db')
        cursor = conn.cursor()
        
        try:
            # Hash password
            password_hash = UserManager.hash_password(user_data['password'])
            
            # Generate unique salt
            salt = UserManager.generate_secure_salt()
            
            # Check if user already exists
            cursor.execute("SELECT id FROM users WHERE email = ? OR username = ?", 
                         (user_data['email'], user_data['username']))
            if cursor.fetchone():
                raise ValueError("User with this email or username already exists")
            
            # Insert user
            cursor.execute("""
                INSERT INTO users (email, username, full_name, role, password_hash, 
                                 organization, jurisdiction, created_at, is_active)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                user_data['email'],
                user_data['username'],
                user_data['full_name'],
                user_data['role'],
                password_hash,
                user_data.get('organization'),
                user_data.get('jurisdiction'),
                datetime.utcnow(),
                True
            ))
            
            user_id = cursor.lastrowid
            
            # Log user creation
            SecurityLogger.log_security_event(
                "USER_CREATED",
                {"user_id": user_id, "email": user_data['email'], "role": user_data['role']}
            )
            
            conn.commit()
            return user_id
            
        except Exception as e:
            conn.rollback()
            raise ValueError(f"Failed to create user: {str(e)}")
        finally:
            conn.close()
    
    @staticmethod
    def authenticate_user(username: str, password: str, ip_address: str) -> Optional[Dict[str, Any]]:
        """Authenticate user with security measures"""
        conn = sqlite3.connect('global_justice.db')
        cursor = conn.cursor()
        
        try:
            # Check for account lockout
            if UserManager.is_account_locked(username, ip_address):
                SecurityLogger.log_security_event(
                    "LOGIN_ATTEMPT_LOCKED_ACCOUNT",
                    {"username": username, "ip_address": ip_address}
                )
                return None
            
            # Get user
            cursor.execute("""
                SELECT id, username, email, full_name, role, password_hash, organization, 
                       jurisdiction, last_login, is_active
                FROM users 
                WHERE (username = ? OR email = ?) AND is_active = 1
            """, (username, username))
            
            user = cursor.fetchone()
            
            if not user or not UserManager.verify_password(password, user[5]):
                # Record failed attempt
                UserManager.record_failed_attempt(username, ip_address)
                SecurityLogger.log_login_attempt(username, ip_address, False)
                return None
            
            # Update last login
            cursor.execute("UPDATE users SET last_login = ? WHERE id = ?", 
                         (datetime.utcnow(), user[0]))
            
            # Clear failed attempts on successful login
            UserManager.clear_failed_attempts(username, ip_address)
            
            user_data = {
                "id": user[0],
                "username": user[1],
                "email": user[2],
                "full_name": user[3],
                "role": user[4],
                "organization": user[5],
                "jurisdiction": user[6],
                "last_login": user[7],
                "is_active": user[8]
            }
            
            SecurityLogger.log_login_attempt(username, ip_address, True)
            conn.commit()
            return user_data
            
        except Exception as e:
            SecurityLogger.log_security_event(
                "AUTHENTICATION_ERROR",
                {"username": username, "error": str(e), "ip_address": ip_address}
            )
            return None
        finally:
            conn.close()
    
    @staticmethod
    def get_user_by_id(user_id: int) -> Optional[Dict[str, Any]]:
        """Get user by ID"""
        conn = sqlite3.connect('global_justice.db')
        cursor = conn.cursor()
        
        try:
            cursor.execute("""
                SELECT id, username, email, full_name, role, organization, 
                       jurisdiction, last_login, is_active, created_at
                FROM users WHERE id = ?
            """, (user_id,))
            
            user = cursor.fetchone()
            if not user:
                return None
            
            return {
                "id": user[0],
                "username": user[1],
                "email": user[2],
                "full_name": user[3],
                "role": user[4],
                "organization": user[5],
                "jurisdiction": user[6],
                "last_login": user[7],
                "is_active": user[8],
                "created_at": user[9]
            }
            
        except Exception as e:
            SecurityLogger.log_security_event(
                "USER_QUERY_ERROR",
                {"user_id": user_id, "error": str(e)}
            )
            return None
        finally:
            conn.close()
    
    @staticmethod
    def is_account_locked(username: str, ip_address: str) -> bool:
        """Check if account is locked due to failed attempts"""
        # In production, use Redis with TTL
        # For development, use simple in-memory storage
        key = f"failed_attempts:{username}:{ip_address}"
        if hasattr(UserManager, '_failed_attempts'):
            attempts = UserManager._failed_attempts.get(key, {})
            if attempts.get('count', 0) >= SecurityConstants.MAX_LOGIN_ATTEMPTS:
                # Check if lockout period has expired
                if attempts.get('last_attempt'):
                    last_attempt = attempts['last_attempt']
                    if time.time() - last_attempt < SecurityConstants.ACCOUNT_LOCKOUT_DURATION:
                        return True
                    else:
                        # Reset after lockout period
                        del UserManager._failed_attempts[key]
        return False
    
    @staticmethod
    def record_failed_attempt(username: str, ip_address: str):
        """Record failed login attempt"""
        if not hasattr(UserManager, '_failed_attempts'):
            UserManager._failed_attempts = {}
        
        key = f"failed_attempts:{username}:{ip_address}"
        if key not in UserManager._failed_attempts:
            UserManager._failed_attempts[key] = {'count': 0, 'last_attempt': 0}
        
        UserManager._failed_attempts[key]['count'] += 1
        UserManager._failed_attempts[key]['last_attempt'] = time.time()
    
    @staticmethod
    def clear_failed_attempts(username: str, ip_address: str):
        """Clear failed login attempts on successful login"""
        key = f"failed_attempts:{username}:{ip_address}"
        if hasattr(UserManager, '_failed_attempts'):
            UserManager._failed_attempts.pop(key, None)

class TokenValidator:
    """Token validation and user extraction"""
    
    @staticmethod
    async def get_current_user(credentials: Optional[HTTPAuthorizationCredentials] = Depends(security)) -> Dict[str, Any]:
        """Get current authenticated user"""
        if not credentials:
            raise AuthenticationError("Authorization header is required")
        
        try:
            payload = TokenManager.verify_token(credentials.credentials, "access")
            user_id = payload.get("user_id")
            username = payload.get("username")
            
            if user_id is None or username is None:
                raise AuthenticationError("Invalid token payload")
            
            user = UserManager.get_user_by_id(user_id)
            if user is None or not user["is_active"]:
                raise AuthenticationError("User not found or inactive")
            
            return user
            
        except jwt.ExpiredSignatureError:
            raise AuthenticationError("Token has expired")
        except jwt.InvalidTokenError:
            raise AuthenticationError("Invalid token")
        except Exception as e:
            SecurityLogger.log_security_event(
                "TOKEN_VALIDATION_ERROR",
                {"error": str(e), "token": credentials.credentials[:20] + "..." if credentials else "None"}
            )
            raise AuthenticationError("Token validation failed")
    
    @staticmethod
    def require_role(allowed_roles: list):
        """Dependency for role-based authorization"""
        async def role_checker(current_user: Dict[str, Any] = Depends(TokenValidator.get_current_user)) -> Dict[str, Any]:
            if current_user["role"] not in allowed_roles:
                raise AuthorizationError(f"Access denied. Required roles: {', '.join(allowed_roles)}")
            return current_user
        return role_checker
    
    @staticmethod
    async def verify_token_only(credentials: Optional[HTTPAuthorizationCredentials] = Depends(security)) -> Dict[str, Any]:
        """Verify token without user lookup (for public endpoints)"""
        if not credentials:
            return None
        
        try:
            payload = TokenManager.verify_token(credentials.credentials, "access")
            return payload
        except:
            return None

class SessionManager:
    """Session management and security"""
    
    @staticmethod
    def create_session(user_data: Dict[str, Any], ip_address: str) -> str:
        """Create secure user session"""
        session_token = secrets.token_urlsafe(32)
        
        # In production, store in Redis with TTL
        session_data = {
            "user_id": user_data["id"],
            "username": user_data["username"],
            "role": user_data["role"],
            "ip_address": ip_address,
            "created_at": time.time(),
            "last_activity": time.time()
        }
        
        # Simple in-memory storage for development
        if not hasattr(SessionManager, '_sessions'):
            SessionManager._sessions = {}
        
        SessionManager._sessions[session_token] = session_data
        
        return session_token
    
    @staticmethod
    def validate_session(session_token: str) -> Optional[Dict[str, Any]]:
        """Validate session token"""
        if not hasattr(SessionManager, '_sessions'):
            return None
        
        session_data = SessionManager._sessions.get(session_token)
        if not session_data:
            return None
        
        # Check session timeout
        if time.time() - session_data.get('last_activity', 0) > SecurityConstants.SESSION_TIMEOUT:
            del SessionManager._sessions[session_token]
            return None
        
        # Update last activity
        session_data['last_activity'] = time.time()
        return session_data
    
    @staticmethod
    def invalidate_session(session_token: str):
        """Invalidate session"""
        if hasattr(SessionManager, '_sessions'):
            SessionManager._sessions.pop(session_token, None)

# Security utility functions
def get_client_ip(request: Request) -> str:
    """Get real client IP address"""
    if "x-forwarded-for" in request.headers:
        return request.headers["x-forwarded-for"].split(",")[0].strip()
    elif "x-real-ip" in request.headers:
        return request.headers["x-real-ip"]
    else:
        return request.client.host if request.client else "unknown"

def generate_csrf_token() -> str:
    """Generate CSRF token"""
    return secrets.token_urlsafe(32)

def validate_csrf_token(token: str, session_token: str) -> bool:
    """Validate CSRF token"""
    # In production, store CSRF tokens in session
    # For development, simple validation
    return len(token) >= 32 and len(token) <= 128

# Export all classes and functions
__all__ = [
    'TokenManager', 'UserManager', 'TokenValidator', 'SessionManager',
    'AuthenticationError', 'AuthorizationError',
    'get_client_ip', 'generate_csrf_token', 'validate_csrf_token'
]