#!/usr/bin/env python3
"""
Security Models for Input Validation
Provides comprehensive Pydantic models with validation
Author: MiniMax Agent
"""

from pydantic import BaseModel, EmailStr, Field, validator, root_validator
from typing import Optional, List, Dict, Any, Union
from datetime import datetime
import re
from enum import Enum

from config import SecurityConstants, validate_password_strength, validate_username

class UserRole(str, Enum):
    """User roles enumeration"""
    ADMIN = "admin"
    JUDGE = "judge"
    CITIZEN = "citizen"
    BUSINESS = "business"
    LAWYER = "lawyer"
    OFFICER = "officer"

class CaseType(str, Enum):
    """Case types enumeration"""
    CRIMINAL = "criminal"
    CIVIL = "civil"
    ADMINISTRATIVE = "administrative"

class CaseStatus(str, Enum):
    """Case status enumeration"""
    PENDING = "pending"
    ACTIVE = "active"
    UNDER_REVIEW = "under_review"
    SCHEDULED = "scheduled"
    CLOSED = "closed"
    DISMISSED = "dismissed"
    SETTLED = "settled"

class TransactionType(str, Enum):
    """Transaction types enumeration"""
    EVIDENCE_UPLOAD = "evidence_upload"
    EVIDENCE_ACCESS = "evidence_access"
    CASE_UPDATE = "case_update"
    AI_ANALYSIS = "ai_analysis"
    USER_AUTH = "user_auth"
    ADMIN_ACTION = "admin_action"

class SecureUserCreate(BaseModel):
    """Secure user registration model"""
    
    email: EmailStr = Field(..., description="Valid email address")
    username: str = Field(
        ...,
        min_length=SecurityConstants.MIN_USERNAME_LENGTH,
        max_length=SecurityConstants.MAX_USERNAME_LENGTH,
        description="Username between 3-50 characters"
    )
    full_name: str = Field(
        ...,
        min_length=2,
        max_length=100,
        description="Full name between 2-100 characters"
    )
    password: str = Field(
        ...,
        min_length=SecurityConstants.MIN_PASSWORD_LENGTH,
        max_length=SecurityConstants.MAX_PASSWORD_LENGTH,
        description=f"Password must be at least {SecurityConstants.MIN_PASSWORD_LENGTH} characters"
    )
    role: UserRole = Field(default=UserRole.CITIZEN, description="User role")
    organization: Optional[str] = Field(None, max_length=200)
    jurisdiction: Optional[str] = Field(None, max_length=100)
    
    @validator('username')
    def validate_username(cls, v):
        is_valid, error = validate_username(v)
        if not is_valid:
            raise ValueError(error)
        return v
    
    @validator('password')
    def validate_password_strength(cls, v):
        is_valid, error = validate_password_strength(v)
        if not is_valid:
            raise ValueError(error)
        return v
    
    @validator('full_name')
    def validate_full_name(cls, v):
        # Remove potentially dangerous characters
        if any(char in v for char in ['<', '>', '"', "'", '&', '%', '$', '#', '@', '!']):
            raise ValueError("Name contains invalid characters")
        return v.strip()

class SecureUserLogin(BaseModel):
    """Secure user login model"""
    
    username: str = Field(..., description="Username or email")
    password: str = Field(..., min_length=1, description="User password")
    
    @validator('username')
    def validate_username_field(cls, v):
        # Basic validation for username field
        if len(v.strip()) < SecurityConstants.MIN_USERNAME_LENGTH:
            raise ValueError("Username must be at least 3 characters long")
        
        # Check for potentially malicious patterns
        dangerous_patterns = [r'<', r'>', r'javascript:', r'vbscript:']
        for pattern in dangerous_patterns:
            if re.search(pattern, v, re.IGNORECASE):
                raise ValueError("Invalid characters in username")
        
        return v.strip()
    
    @validator('password')
    def validate_password(cls, v):
        if len(v) == 0:
            raise ValueError("Password cannot be empty")
        return v

class SecureUserUpdate(BaseModel):
    """Secure user update model"""
    
    email: Optional[EmailStr] = None
    full_name: Optional[str] = Field(None, min_length=2, max_length=100)
    organization: Optional[str] = Field(None, max_length=200)
    jurisdiction: Optional[str] = Field(None, max_length=100)
    
    @validator('full_name')
    def validate_full_name_optional(cls, v):
        if v is not None:
            if any(char in v for char in ['<', '>', '"', "'", '&', '%', '$', '#', '@', '!']):
                raise ValueError("Name contains invalid characters")
            return v.strip()
        return v

class SecureCaseCreate(BaseModel):
    """Secure case creation model"""
    
    case_type: CaseType = Field(..., description="Type of case")
    title: str = Field(..., min_length=5, max_length=200, description="Case title")
    description: str = Field(..., min_length=10, max_length=5000, description="Case description")
    
    # Criminal case specific fields
    crime_type: Optional[str] = Field(None, max_length=100)
    severity: Optional[str] = Field(None, max_length=50)
    
    # Civil case specific fields  
    dispute_category: Optional[str] = Field(None, max_length=100)
    contract_details: Optional[Dict[str, Any]] = None
    damages_claimed: Optional[float] = Field(None, ge=0)
    
    # Common fields
    priority: str = Field(default="medium", regex="^(low|medium|high|critical)$")
    estimated_duration: Optional[str] = Field(None, max_length=50)
    
    @validator('title')
    def validate_title(cls, v):
        # Remove potentially dangerous characters
        if any(char in v for char in ['<', '>', '"', "'", '&', '%', '$', '#', '@', '!']):
            raise ValueError("Title contains invalid characters")
        return v.strip()
    
    @validator('description')
    def validate_description(cls, v):
        # Remove potentially dangerous characters but allow basic formatting
        v = re.sub(r'[<>"&\$#@!]', '', v)
        return v.strip()
    
    @validator('crime_type')
    def validate_crime_type(cls, v, values):
        # Only validate crime_type for criminal cases
        if values.get('case_type') == CaseType.CRIMINAL and not v:
            raise ValueError("Crime type is required for criminal cases")
        return v
    
    @validator('dispute_category')
    def validate_dispute_category(cls, v, values):
        # Only validate dispute_category for civil cases  
        if values.get('case_type') == CaseType.CIVIL and not v:
            raise ValueError("Dispute category is required for civil cases")
        return v

class SecureCaseUpdate(BaseModel):
    """Secure case update model"""
    
    title: Optional[str] = Field(None, min_length=5, max_length=200)
    description: Optional[str] = Field(None, min_length=10, max_length=5000)
    status: Optional[CaseStatus] = None
    priority: Optional[str] = Field(None, regex="^(low|medium|high|critical)$")
    estimated_duration: Optional[str] = Field(None, max_length=50)
    
    @validator('title')
    def validate_title_update(cls, v):
        if v is not None:
            if any(char in v for char in ['<', '>', '"', "'", '&', '%', '$', '#', '@', '!']):
                raise ValueError("Title contains invalid characters")
            return v.strip()
        return v
    
    @validator('description')
    def validate_description_update(cls, v):
        if v is not None:
            v = re.sub(r'[<>"&\$#@!]', '', v)
            return v.strip()
        return v

class SecureEvidenceUpload(BaseModel):
    """Secure evidence upload model"""
    
    case_id: str = Field(..., min_length=1, max_length=50, description="Case ID")
    evidence_type: str = Field(
        ..., 
        regex="^(document|audio|video|image|testimony|forensic|financial|contract|other)$",
        description="Type of evidence"
    )
    description: str = Field(..., min_length=5, max_length=500, description="Evidence description")
    
    @validator('case_id')
    def validate_case_id(cls, v):
        # Ensure case_id doesn't contain potentially dangerous characters
        if any(char in v for char in ['<', '>', '"', "'", '&', '%', '$', '#', '@', '!', '/', '\\']):
            raise ValueError("Invalid case ID format")
        return v.strip()
    
    @validator('description')
    def validate_description_evidence(cls, v):
        if any(char in v for char in ['<', '>', '"', "'", '&', '%', '$', '#', '@', '!']):
            raise ValueError("Description contains invalid characters")
        return v.strip()

class SecureFileUpload(BaseModel):
    """Secure file upload metadata"""
    
    filename: str = Field(..., min_length=1, max_length=255, description="Original filename")
    content_type: str = Field(..., description="MIME type")
    file_size: int = Field(..., ge=1, description="File size in bytes")
    description: str = Field(..., min_length=5, max_length=500)
    
    @validator('filename')
    def validate_filename(cls, v):
        # Check for dangerous characters in filename
        dangerous_chars = ['<', '>', ':', '"', '|', '?', '*', '/', '\\']
        if any(char in v for char in dangerous_chars):
            raise ValueError("Filename contains invalid characters")
        
        # Check filename length
        if len(v) > 255:
            raise ValueError("Filename too long")
        
        return v
    
    @validator('file_size')
    def validate_file_size(cls, v):
        if v > SecurityConstants.MAX_FILE_SIZE:
            raise ValueError(f"File size exceeds maximum allowed size")
        return v

class SecureQueryParams(BaseModel):
    """Secure query parameters model"""
    
    limit: int = Field(default=50, ge=1, le=100, description="Number of results per page")
    offset: int = Field(default=0, ge=0, description="Number of results to skip")
    search: Optional[str] = Field(None, max_length=100, description="Search query")
    
    @validator('search')
    def validate_search(cls, v):
        if v is not None:
            # Remove potentially dangerous characters from search
            v = re.sub(r'[<>"&\$#@!]', '', v)
            return v.strip()
        return v

class SecureAnalysisRequest(BaseModel):
    """Secure AI analysis request model"""
    
    case_id: str = Field(..., min_length=1, max_length=50)
    analysis_type: str = Field(default="full_analysis", regex="^(full_analysis|risk_assessment|evidence_review|compliance_check)$")
    
    @validator('case_id')
    def validate_case_id_analysis(cls, v):
        if any(char in v for char in ['<', '>', '"', "'", '&', '%', '$', '#', '@', '!', '/', '\\']):
            raise ValueError("Invalid case ID format")
        return v.strip()

class SecurePasswordChange(BaseModel):
    """Secure password change model"""
    
    current_password: str = Field(..., min_length=1, description="Current password")
    new_password: str = Field(..., min_length=SecurityConstants.MIN_PASSWORD_LENGTH, description="New password")
    confirm_password: str = Field(..., description="Confirm new password")
    
    @validator('new_password')
    def validate_new_password(cls, v):
        is_valid, error = validate_password_strength(v)
        if not is_valid:
            raise ValueError(error)
        return v
    
    @root_validator
    def passwords_match(cls, values):
        new_password = values.get('new_password')
        confirm_password = values.get('confirm_password')
        
        if new_password and confirm_password and new_password != confirm_password:
            raise ValueError("New passwords do not match")
        
        return values

class SecureTokenResponse(BaseModel):
    """Secure token response model"""
    
    access_token: str = Field(..., description="JWT access token")
    refresh_token: str = Field(..., description="Refresh token")
    token_type: str = Field(default="bearer", description="Token type")
    expires_in: int = Field(..., description="Token expiration time in seconds")
    user: Dict[str, Any] = Field(..., description="User information")

class ErrorResponse(BaseModel):
    """Standard error response model"""
    
    error: str = Field(..., description="Error type")
    message: str = Field(..., description="Error message")
    details: Optional[Dict[str, Any]] = None
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    request_id: Optional[str] = None

class SuccessResponse(BaseModel):
    """Standard success response model"""
    
    success: bool = Field(default=True)
    message: str = Field(..., description="Success message")
    data: Optional[Dict[str, Any]] = None
    timestamp: datetime = Field(default_factory=datetime.utcnow)

# Export all models
__all__ = [
    'UserRole', 'CaseType', 'CaseStatus', 'TransactionType',
    'SecureUserCreate', 'SecureUserLogin', 'SecureUserUpdate',
    'SecureCaseCreate', 'SecureCaseUpdate', 
    'SecureEvidenceUpload', 'SecureFileUpload',
    'SecureQueryParams', 'SecureAnalysisRequest',
    'SecurePasswordChange', 'SecureTokenResponse',
    'ErrorResponse', 'SuccessResponse'
]