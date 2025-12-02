"""
Payment Models for AI Judge Platform
Supports multiple payment gateways and escrow system
"""

from pydantic import BaseModel, Field
from typing import Optional, Literal
from datetime import datetime

# Payment Gateway Types
PaymentGateway = Literal["razorpay", "stripe", "paypal", "cashfree"]
PaymentStatus = Literal["pending", "processing", "completed", "failed", "refunded", "escrowed", "released"]
PricingTier = Literal["basic", "standard", "premium", "enterprise"]

class PricingPlan(BaseModel):
    """Pricing plan for case types"""
    tier: PricingTier
    name: str
    price: float  # in USD
    max_dispute_amount: Optional[float] = None
    features: list[str]
    processing_time: str  # e.g., "7-14 days"
    ai_provider: str  # "gpt-4", "claude", "both"

class PaymentCreate(BaseModel):
    """Create a new payment"""
    case_id: str
    amount: float = Field(..., gt=0, description="Payment amount in USD")
    currency: str = Field(default="USD", description="Currency code")
    gateway: PaymentGateway = Field(..., description="Payment gateway to use")
    pricing_tier: PricingTier = Field(..., description="Selected pricing tier")
    return_url: Optional[str] = Field(None, description="URL to redirect after payment")
    cancel_url: Optional[str] = Field(None, description="URL to redirect if cancelled")

class PaymentResponse(BaseModel):
    """Payment response"""
    id: str
    case_id: str
    user_id: str
    amount: float
    currency: str
    gateway: PaymentGateway
    status: PaymentStatus
    transaction_id: Optional[str] = None
    gateway_order_id: Optional[str] = None
    payment_url: Optional[str] = None  # For redirect-based payments
    created_at: str
    updated_at: str
    escrow_released: bool = False

class PaymentVerify(BaseModel):
    """Verify payment from gateway webhook"""
    payment_id: str
    gateway: PaymentGateway
    transaction_id: str
    signature: Optional[str] = None  # For Razorpay signature verification
    metadata: Optional[dict] = None

class PaymentCallback(BaseModel):
    """Payment gateway callback data"""
    payment_id: str
    gateway_payment_id: str
    gateway_order_id: Optional[str] = None
    signature: Optional[str] = None
    status: str

class EscrowRelease(BaseModel):
    """Release escrow funds"""
    payment_id: str
    release_to: Literal["claimant", "respondent", "split"]
    split_percentage: Optional[float] = Field(None, ge=0, le=100, description="Percentage to claimant if split")
    reason: str
    
class RefundRequest(BaseModel):
    """Request a refund"""
    payment_id: str
    amount: Optional[float] = None  # Partial refund if specified
    reason: str

class TransactionHistory(BaseModel):
    """Transaction history entry"""
    id: str
    payment_id: str
    action: str  # "created", "completed", "escrowed", "released", "refunded"
    amount: float
    status: PaymentStatus
    details: Optional[str] = None
    created_at: str

# Pricing Tiers Configuration
PRICING_TIERS = {
    "basic": PricingPlan(
        tier="basic",
        name="Basic Dispute Resolution",
        price=49.00,
        max_dispute_amount=1000.00,
        features=[
            "AI-powered case analysis",
            "Basic legal reasoning",
            "Non-binding recommendation",
            "Email support",
            "PDF report"
        ],
        processing_time="7-14 days",
        ai_provider="gpt-4"
    ),
    "standard": PricingPlan(
        tier="standard",
        name="Standard Arbitration",
        price=149.00,
        max_dispute_amount=10000.00,
        features=[
            "Advanced AI analysis (Claude + GPT-4)",
            "Detailed legal reasoning",
            "Binding arbitration option",
            "Priority support",
            "Document evidence analysis",
            "Precedent research",
            "Escrow service"
        ],
        processing_time="5-10 days",
        ai_provider="both"
    ),
    "premium": PricingPlan(
        tier="premium",
        name="Premium Arbitration",
        price=499.00,
        max_dispute_amount=50000.00,
        features=[
            "Multi-AI consensus (Claude + GPT-4)",
            "Comprehensive legal analysis",
            "Binding arbitration",
            "24/7 priority support",
            "Advanced evidence analysis",
            "Expert witness consultation",
            "Escrow service",
            "Fast-track processing",
            "Video hearing option"
        ],
        processing_time="3-7 days",
        ai_provider="both"
    ),
    "enterprise": PricingPlan(
        tier="enterprise",
        name="Enterprise Solution",
        price=1999.00,
        max_dispute_amount=None,  # No limit
        features=[
            "Dedicated AI arbitration panel",
            "Custom legal frameworks",
            "Binding arbitration with enforcement",
            "Dedicated account manager",
            "Unlimited evidence uploads",
            "Expert legal consultation",
            "Escrow service",
            "Expedited 48-hour processing",
            "Virtual courtroom hearing",
            "Real-time voice AI assistant"
        ],
        processing_time="2-5 days",
        ai_provider="both"
    )
}
