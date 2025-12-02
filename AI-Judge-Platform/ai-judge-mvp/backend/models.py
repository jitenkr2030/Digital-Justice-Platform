"""
Pydantic Models for AI Judge Platform
Request/Response schemas for API endpoints
"""

from pydantic import BaseModel, EmailStr, Field, validator
from typing import Optional, List
from datetime import datetime
from enum import Enum


# ===== Enums =====
class UserRole(str, Enum):
    """User roles in the system"""
    USER = "user"           # Regular user who files cases
    LAWYER = "lawyer"       # Legal professional
    JUDGE = "judge"         # Can review and approve judgments
    ADMIN = "admin"         # Full system access


class CaseStatus(str, Enum):
    """Case processing statuses"""
    PENDING = "Pending"
    UNDER_ANALYSIS = "Under Analysis"
    JUDGMENT_ISSUED = "Judgment Issued"
    SETTLED = "Settled"
    CLOSED = "Closed"


# ===== User Models =====
class UserCreate(BaseModel):
    """User registration request"""
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=100)
    full_name: str = Field(..., min_length=2, max_length=100)
    role: Optional[UserRole] = UserRole.USER
    phone: Optional[str] = None
    
    @validator('password')
    def validate_password(cls, v):
        """Ensure password has minimum complexity"""
        if len(v) < 8:
            raise ValueError('Password must be at least 8 characters')
        if not any(char.isdigit() for char in v):
            raise ValueError('Password must contain at least one digit')
        if not any(char.isupper() for char in v):
            raise ValueError('Password must contain at least one uppercase letter')
        return v


class UserLogin(BaseModel):
    """User login request"""
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    """User data response (no password)"""
    id: str
    email: str
    full_name: str
    role: str
    phone: Optional[str]
    created_at: str
    is_active: bool


class UserUpdate(BaseModel):
    """User profile update"""
    full_name: Optional[str] = None
    phone: Optional[str] = None
    current_password: Optional[str] = None
    new_password: Optional[str] = None


class TokenResponse(BaseModel):
    """Authentication token response"""
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: UserResponse


class RefreshTokenRequest(BaseModel):
    """Refresh token request"""
    refresh_token: str


# ===== Case Models =====
class CaseCreate(BaseModel):
    """Create new case request"""
    category: str
    claimant_name: str
    claimant_email: EmailStr
    respondent_name: str
    respondent_email: EmailStr
    description: str
    dispute_amount: float = Field(..., ge=0)


class CaseResponse(BaseModel):
    """Case data response"""
    id: str
    case_number: str
    user_id: str  # Owner of the case
    category: str
    claimant_name: str
    claimant_email: str
    respondent_name: str
    respondent_email: str
    description: str
    dispute_amount: float
    status: str
    created_at: str
    updated_at: str


class CaseListResponse(BaseModel):
    """Paginated case list response"""
    total: int
    cases: List[CaseResponse]
    page: int
    page_size: int


# ===== Evidence Models =====
class EvidenceResponse(BaseModel):
    """Evidence file response"""
    id: str
    case_id: str
    file_name: str
    file_type: str
    uploaded_at: str


# ===== Analysis Models =====
class TimelineEvent(BaseModel):
    """Timeline event in case analysis"""
    date: str
    event: str
    source: str


class AnalysisResponse(BaseModel):
    """Case analysis response"""
    id: str
    case_id: str
    timeline: List[TimelineEvent]
    key_issues: List[str]
    fraud_score: int
    evidence_summary: str
    created_at: str


# ===== Judgment Models =====
class JudgmentResponse(BaseModel):
    """Judgment response"""
    id: str
    case_id: str
    legal_reasoning: str
    precedents: List[str]
    recommendation: str
    ruling: str
    confidence_score: int
    judgment_type: str
    created_at: str


# ===== Statistics Models =====
class StatisticsResponse(BaseModel):
    """Platform statistics response"""
    total_cases: int
    pending: int
    under_analysis: int
    resolved: int
    total_users: int
    categories: List[dict]


# ===== Error Response =====
class ErrorResponse(BaseModel):
    """Standard error response"""
    detail: str
    error_code: Optional[str] = None
