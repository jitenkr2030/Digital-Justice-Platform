#!/usr/bin/env python3
"""
Secure Configuration Module for Global Justice Ecosystem
Handles environment variables, validation, and security settings
Author: MiniMax Agent
"""

import os
from typing import List, Optional
from pydantic import BaseSettings, EmailStr, validator
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

class SecuritySettings(BaseSettings):
    """Security-related configuration with validation"""
    
    # JWT Configuration
    JWT_SECRET_KEY: str
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7
    
    # Encryption
    SECRET_KEY: str
    ENCRYPTION_KEY: str
    
    # Database
    DATABASE_URL: str = "sqlite:///./global_justice.db"
    
    # CORS Configuration
    CORS_ORIGINS: str = "http://localhost:3000"
    ALLOWED_HOSTS: str = "localhost,127.0.0.1"
    
    # Rate Limiting
    REDIS_URL: str = "redis://localhost:6379"
    RATE_LIMIT_PER_MINUTE: int = 60
    RATE_LIMIT_PER_HOUR: int = 1000
    
    # Session Security
    MAX_LOGIN_ATTEMPTS: int = 5
    ACCOUNT_LOCKOUT_DURATION: int = 900  # 15 minutes
    SESSION_TIMEOUT_MINUTES: int = 30
    
    # File Upload Security
    MAX_FILE_SIZE: int = 52428800  # 50MB
    ALLOWED_FILE_TYPES: str = "pdf,doc,docx,txt,jpg,jpeg,png,mp3,mp4,wav"
    
    # Email Configuration
    SMTP_HOST: str = "localhost"
    SMTP_PORT: int = 587
    SMTP_USER: str = ""
    SMTP_PASSWORD: str = ""
    FROM_EMAIL: EmailStr
    
    # API Configuration
    API_V1_PREFIX: str = "/api/v1"
    API_DOCS_ENABLED: bool = True
    DEBUG: bool = False
    
    # Security Headers
    CONTENT_SECURITY_POLICY: str = "default-src 'self'"
    X_FRAME_OPTIONS: str = "DENY"
    X_CONTENT_TYPE_OPTIONS: str = "nosniff"
    X_XSS_PROTECTION: str = "1; mode=block"
    STRICT_TRANSPORT_SECURITY: str = "max-age=31536000; includeSubDomains"
    
    # Blockchain
    BLOCKCHAIN_NETWORK: str = "hyperledger"
    BLOCKCHAIN_NODES: str = "http://localhost:3001"
    
    # AI Configuration
    AI_SERVICE_URL: str = "http://localhost:8001"
    AI_MODEL_VERSION: str = "v1.0.0"
    
    # Logging
    LOG_LEVEL: str = "INFO"
    LOG_FILE: str = "logs/app.log"
    
    # Monitoring
    HEALTH_CHECK_INTERVAL: int = 30
    
    @validator('JWT_SECRET_KEY')
    def validate_jwt_secret(cls, v):
        if len(v) < 32:
            raise ValueError('JWT_SECRET_KEY must be at least 32 characters long')
        return v
    
    @validator('SECRET_KEY')
    def validate_secret_key(cls, v):
        if len(v) < 32:
            raise ValueError('SECRET_KEY must be at least 32 characters long')
        return v
    
    @validator('ENCRYPTION_KEY')
    def validate_encryption_key(cls, v):
        if len(v) != 32:
            raise ValueError('ENCRYPTION_KEY must be exactly 32 characters long')
        return v
    
    @validator('ALLOWED_FILE_TYPES')
    def validate_file_types(cls, v):
        allowed_types = ['pdf', 'doc', 'docx', 'txt', 'jpg', 'jpeg', 'png', 'mp3', 'mp4', 'wav']
        types_list = [t.strip().lower() for t in v.split(',')]
        invalid_types = [t for t in types_list if t not in allowed_types]
        if invalid_types:
            raise ValueError(f'Invalid file types: {invalid_types}')
        return v
    
    def get_cors_origins(self) -> List[str]:
        """Parse CORS origins from string to list"""
        return [origin.strip() for origin in self.CORS_ORIGINS.split(',')]
    
    def get_allowed_hosts(self) -> List[str]:
        """Parse allowed hosts from string to list"""
        return [host.strip() for host in self.ALLOWED_HOSTS.split(',')]
    
    def get_allowed_file_types(self) -> List[str]:
        """Parse allowed file types from string to list"""
        return [ft.strip().lower() for ft in self.ALLOWED_FILE_TYPES.split(',')]
    
    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"

# Global settings instance
settings = SecuritySettings()

# Security constants for validation
class SecurityConstants:
    """Security validation constants"""
    
    # Password requirements
    MIN_PASSWORD_LENGTH = 12
    MAX_PASSWORD_LENGTH = 128
    REQUIRE_UPPERCASE = True
    REQUIRE_LOWERCASE = True
    REQUIRE_NUMBERS = True
    REQUIRE_SPECIAL_CHARS = True
    
    # Username requirements
    MIN_USERNAME_LENGTH = 3
    MAX_USERNAME_LENGTH = 50
    
    # File validation
    MAX_FILE_SIZE = settings.MAX_FILE_SIZE
    ALLOWED_MIME_TYPES = {
        'application/pdf': 'pdf',
        'application/msword': 'doc',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
        'text/plain': 'txt',
        'image/jpeg': 'jpg',
        'image/jpg': 'jpg',
        'image/png': 'png',
        'audio/mp3': 'mp3',
        'audio/mpeg': 'mp3',
        'video/mp4': 'mp4',
        'audio/wav': 'wav'
    }
    
    # Session security
    MAX_LOGIN_ATTEMPTS = settings.MAX_LOGIN_ATTEMPTS
    ACCOUNT_LOCKOUT_DURATION = settings.ACCOUNT_LOCKOUT_DURATION
    SESSION_TIMEOUT = settings.SESSION_TIMEOUT_MINUTES * 60  # Convert to seconds
    
    # Rate limiting
    RATE_LIMIT_PER_MINUTE = settings.RATE_LIMIT_PER_MINUTE
    RATE_LIMIT_PER_HOUR = settings.RATE_LIMIT_PER_HOUR

def validate_password_strength(password: str) -> tuple[bool, str]:
    """
    Validate password strength according to security requirements
    
    Returns:
        tuple: (is_valid, error_message)
    """
    if len(password) < SecurityConstants.MIN_PASSWORD_LENGTH:
        return False, f"Password must be at least {SecurityConstants.MIN_PASSWORD_LENGTH} characters long"
    
    if len(password) > SecurityConstants.MAX_PASSWORD_LENGTH:
        return False, f"Password must be at most {SecurityConstants.MAX_PASSWORD_LENGTH} characters long"
    
    if SecurityConstants.REQUIRE_UPPERCASE and not any(c.isupper() for c in password):
        return False, "Password must contain at least one uppercase letter"
    
    if SecurityConstants.REQUIRE_LOWERCASE and not any(c.islower() for c in password):
        return False, "Password must contain at least one lowercase letter"
    
    if SecurityConstants.REQUIRE_NUMBERS and not any(c.isdigit() for c in password):
        return False, "Password must contain at least one number"
    
    if SecurityConstants.REQUIRE_SPECIAL_CHARS and not any(c in "!@#$%^&*()_+-=[]{}|;:,.<>?" for c in password):
        return False, "Password must contain at least one special character"
    
    return True, ""

def validate_username(username: str) -> tuple[bool, str]:
    """
    Validate username according to requirements
    
    Returns:
        tuple: (is_valid, error_message)
    """
    if len(username) < SecurityConstants.MIN_USERNAME_LENGTH:
        return False, f"Username must be at least {SecurityConstants.MIN_USERNAME_LENGTH} characters long"
    
    if len(username) > SecurityConstants.MAX_USERNAME_LENGTH:
        return False, f"Username must be at most {SecurityConstants.MAX_USERNAME_LENGTH} characters long"
    
    if not username.replace('_', '').replace('-', '').isalnum():
        return False, "Username can only contain letters, numbers, hyphens, and underscores"
    
    return True, ""

def validate_file_security(filename: str, content_type: str, file_size: int) -> tuple[bool, str]:
    """
    Validate file security before upload
    
    Returns:
        tuple: (is_safe, error_message)
    """
    # Check file size
    if file_size > SecurityConstants.MAX_FILE_SIZE:
        return False, f"File size exceeds maximum allowed size of {SecurityConstants.MAX_FILE_SIZE} bytes"
    
    # Check file extension
    file_ext = filename.split('.')[-1].lower()
    if file_ext not in settings.get_allowed_file_types():
        return False, f"File type '{file_ext}' is not allowed"
    
    # Check MIME type
    if content_type not in SecurityConstants.ALLOWED_MIME_TYPES:
        return False, f"File type '{content_type}' is not allowed"
    
    # Basic filename security
    if any(char in filename for char in ['..', '/', '\\', '<', '>', ':', '"', '|', '?', '*']):
        return False, "Filename contains invalid characters"
    
    return True, ""

def generate_secure_token(length: int = 32) -> str:
    """Generate cryptographically secure random token"""
    import secrets
    import base64
    return base64.urlsafe_b64encode(secrets.token_bytes(length)).decode('utf-8')

def hash_sensitive_data(data: str) -> str:
    """Hash sensitive data using secure algorithm"""
    import hashlib
    return hashlib.sha256(data.encode()).hexdigest()

# Export settings and functions
__all__ = [
    'settings', 
    'SecuritySettings', 
    'SecurityConstants', 
    'validate_password_strength',
    'validate_username', 
    'validate_file_security',
    'generate_secure_token',
    'hash_sensitive_data'
]