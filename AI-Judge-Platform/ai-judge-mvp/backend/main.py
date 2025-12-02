"""
AI Judge Platform - Backend API
FastAPI server for dispute resolution system
"""

from fastapi import FastAPI, HTTPException, UploadFile, File, Form, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime, timedelta
import sqlite3
import json
import os
import uuid
import base64
from dotenv import load_dotenv

# Import authentication and models
from auth import (
    get_password_hash,
    verify_password,
    create_access_token,
    create_refresh_token,
    get_current_user_id,
    decode_token,
    require_authenticated,
    require_admin,
    require_judge
)
from models import (
    UserCreate,
    UserLogin,
    UserResponse,
    TokenResponse,
    RefreshTokenRequest,
    CaseCreate,
    CaseResponse,
    StatisticsResponse,
    ErrorResponse
)
from database import db

# Import payment models and services
from payment_models import (
    PaymentCreate,
    PaymentResponse,
    PaymentVerify,
    PaymentCallback,
    EscrowRelease,
    RefundRequest,
    PRICING_TIERS,
    PricingTier
)
from payment_services import payment_service

# Import Phase 4: Virtual Courtroom models and services
from courtroom_models import (
    SessionCreate, SessionResponse, SessionStatus,
    ParticipantJoin, ParticipantToken, SessionControl,
    CourtRoomState, SessionRecording
)
from courtroom_service import courtroom_service

# Import Phase 4: Voice AI models and services
from voice_ai_models import (
    VoiceSessionCreate, VoiceSessionResponse, VoiceInput,
    VoiceTranscript, VoiceMessage, VoiceResponse,
    LegalQueryRequest, LegalQueryResponse, VoiceAnalysis,
    ConversationMode, VoiceModel
)
from voice_ai_service import voice_ai_service

# Load environment variables
load_dotenv()

# Import AI services
try:
    from ai_services import ai_judge_service
    AI_SERVICES_AVAILABLE = True
except ImportError:
    AI_SERVICES_AVAILABLE = False
    print("WARNING: AI services not available. Running in simulation mode.")

app = FastAPI(title="AI Judge Platform API")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Create uploads directory
os.makedirs("uploads", exist_ok=True)

# Database initialization is handled by database.py

# Helper functions
def generate_case_number(category: str):
    """Generate unique case number"""
    prefix_map = {
        "Contract": "CNT",
        "E-commerce": "ECM",
        "Property": "PRP",
        "Family": "FAM",
        "Business": "BUS",
        "Fraud": "FRD",
        "Cross-border": "XBR"
    }
    prefix = prefix_map.get(category, "GEN")
    number = str(uuid.uuid4().int)[:8]
    return f"{prefix}-{number}"

def get_db_connection():
    """Legacy function for backward compatibility"""
    return db.get_connection()

# AI Analysis Functions
async def analyze_case(case_id: str, case_data: dict, evidence_list: list):
    """
    Perform AI analysis of case using real AI or simulation
    """
    
    # Use AI services if available
    if AI_SERVICES_AVAILABLE:
        analysis_result = await ai_judge_service.analyze_case(
            case_id=case_id,
            case_data=case_data,
            evidence_list=evidence_list
        )
    else:
        # Fallback to simulation
        description = case_data.get('description', '')
        fraud_indicators = ["scam", "fraud", "fake", "stolen", "unauthorized"]
        fraud_score = sum(10 for word in fraud_indicators if word in description.lower())
        fraud_score = min(fraud_score, 85)
        
        analysis_result = {
            "timeline": [
                {"date": "2025-10-15", "event": "Initial agreement established", "source": "Contract"},
                {"date": "2025-11-01", "event": "Dispute arose", "source": "Description"},
                {"date": datetime.now().strftime("%Y-%m-%d"), "event": "Case filed", "source": "System"}
            ],
            "key_issues": [
                "Breach of contract terms regarding delivery timeline",
                "Disagreement on payment terms and conditions",
                "Lack of clear communication between parties"
            ],
            "fraud_score": fraud_score,
            "evidence_summary": f"Analyzed {len(evidence_list)} pieces of evidence.",
            "case_strength": {"claimant": "moderate", "respondent": "moderate"},
            "relevant_laws": ["UNCITRAL Model Law", "Digital Commerce Act 2023"],
            "estimated_resolution_time": "7-14 days"
        }
    
    # Store in database
    conn = get_db_connection()
    analysis_id = str(uuid.uuid4())
    
    conn.execute('''INSERT INTO analysis 
                    (id, case_id, timeline, key_issues, fraud_score, evidence_summary, created_at)
                    VALUES (?, ?, ?, ?, ?, ?, ?)''',
                 (analysis_id, case_id, 
                  json.dumps(analysis_result.get("timeline", [])), 
                  json.dumps(analysis_result.get("key_issues", [])),
                  analysis_result.get("fraud_score", 0),
                  analysis_result.get("evidence_summary", ""),
                  datetime.now().isoformat()))
    conn.commit()
    conn.close()
    
    return analysis_id

async def generate_judgment(case_id: str, case_data: dict, analysis_data: dict, evidence_list: list):
    """
    Generate AI judgment using real AI or simulation
    """
    
    # Use AI services if available
    if AI_SERVICES_AVAILABLE:
        judgment_result = await ai_judge_service.generate_judgment(
            case_id=case_id,
            case_data=case_data,
            analysis_data=analysis_data,
            evidence_list=evidence_list
        )
    else:
        # Fallback to simulation
        description = case_data.get('description', '').lower()
        dispute_amount = case_data.get('dispute_amount', 0)
        category = case_data.get('category', 'General')
        
        # Simple rule-based judgment
        if "breach" in description or "not delivered" in description or "refused" in description:
            ruling = "RULING IN FAVOR OF CLAIMANT"
            recommendation = f"The respondent should compensate the claimant for damages incurred. Recommended settlement: ${dispute_amount * 0.85:,.2f} plus reasonable costs."
        else:
            ruling = "PARTIAL RULING - MEDIATION RECOMMENDED"
            recommendation = f"Both parties share responsibility. Recommended mediated settlement: ${dispute_amount * 0.5:,.2f} split appropriately."
        
        legal_reasoning = f"""Based on the case description and evidence provided, this dispute involves {category} matters.

After careful analysis of the timeline, evidence, and applicable legal frameworks, the following determination is made:

The dispute amount of ${dispute_amount:,.2f} falls within the jurisdiction of this digital arbitration platform.
Both parties have legitimate concerns that warrant consideration."""
        
        judgment_result = {
            "legal_reasoning": legal_reasoning,
            "precedents": [
                "Smith v. Jones (2024) - Similar contract breach case",
                "Digital Commerce Act 2023",
                "UNCITRAL Model Law on International Commercial Arbitration"
            ],
            "recommendation": recommendation,
            "ruling": ruling,
            "confidence_score": 78 + (hash(case_id) % 15),
            "judgment_type": "Non-binding Recommendation"
        }
    
    # Store in database
    conn = get_db_connection()
    judgment_id = str(uuid.uuid4())
    
    conn.execute('''INSERT INTO judgments 
                    (id, case_id, legal_reasoning, precedents, recommendation, 
                     ruling, confidence_score, judgment_type, created_at)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)''',
                 (judgment_id, case_id,
                  judgment_result.get("legal_reasoning", ""),
                  json.dumps(judgment_result.get("precedents", [])),
                  judgment_result.get("recommendation", ""),
                  judgment_result.get("ruling", ""),
                  judgment_result.get("confidence_score", 75),
                  judgment_result.get("judgment_type", "Non-binding Recommendation"),
                  datetime.now().isoformat()))
    conn.commit()
    conn.close()
    
    return judgment_id

# ===== Authentication Endpoints =====

@app.post("/api/auth/register", response_model=TokenResponse)
async def register(user_data: UserCreate):
    """
    Register a new user
    Returns access token and refresh token
    """
    try:
        # Check if user already exists
        existing_user = db.get_user_by_email(user_data.email)
        if existing_user:
            raise HTTPException(
                status_code=400,
                detail="Email already registered"
            )
        
        # Hash password
        password_hash = get_password_hash(user_data.password)
        
        # Create user
        user = db.create_user(
            email=user_data.email,
            password_hash=password_hash,
            full_name=user_data.full_name,
            role=user_data.role or "user",
            phone=user_data.phone
        )
        
        # Create tokens
        access_token = create_access_token(
            data={"sub": user['id'], "email": user['email'], "role": user['role']}
        )
        refresh_token = create_refresh_token(
            data={"sub": user['id']}
        )
        
        # Save refresh token
        db.save_refresh_token(
            user_id=user['id'],
            token=refresh_token,
            expires_at=datetime.utcnow() + timedelta(days=30)
        )
        
        # Return response
        return TokenResponse(
            access_token=access_token,
            refresh_token=refresh_token,
            user=UserResponse(
                id=user['id'],
                email=user['email'],
                full_name=user['full_name'],
                role=user['role'],
                phone=user['phone'],
                created_at=user['created_at'],
                is_active=bool(user['is_active'])
            )
        )
    
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/auth/login", response_model=TokenResponse)
async def login(credentials: UserLogin):
    """
    Login with email and password
    Returns access token and refresh token
    """
    try:
        # Get user
        user = db.get_user_by_email(credentials.email)
        if not user:
            raise HTTPException(
                status_code=401,
                detail="Invalid email or password"
            )
        
        # Check if user is active
        if not user['is_active']:
            raise HTTPException(
                status_code=403,
                detail="Account is deactivated"
            )
        
        # Verify password
        if not verify_password(credentials.password, user['password_hash']):
            raise HTTPException(
                status_code=401,
                detail="Invalid email or password"
            )
        
        # Delete old refresh tokens (invalidate previous sessions)
        db.delete_user_tokens(user['id'])
        
        # Create tokens
        access_token = create_access_token(
            data={"sub": user['id'], "email": user['email'], "role": user['role']}
        )
        refresh_token = create_refresh_token(
            data={"sub": user['id']}
        )
        
        # Save refresh token
        db.save_refresh_token(
            user_id=user['id'],
            token=refresh_token,
            expires_at=datetime.utcnow() + timedelta(days=30)
        )
        
        # Return response
        return TokenResponse(
            access_token=access_token,
            refresh_token=refresh_token,
            user=UserResponse(
                id=user['id'],
                email=user['email'],
                full_name=user['full_name'],
                role=user['role'],
                phone=user['phone'],
                created_at=user['created_at'],
                is_active=bool(user['is_active'])
            )
        )
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/auth/refresh")
async def refresh_token(request: RefreshTokenRequest):
    """
    Refresh access token using refresh token
    """
    try:
        # Verify refresh token exists and is valid
        token_data = db.verify_refresh_token(request.refresh_token)
        if not token_data:
            raise HTTPException(
                status_code=401,
                detail="Invalid or expired refresh token"
            )
        
        # Get user
        user = db.get_user_by_id(token_data['user_id'])
        if not user or not user['is_active']:
            raise HTTPException(
                status_code=401,
                detail="User not found or inactive"
            )
        
        # Create new access token
        access_token = create_access_token(
            data={"sub": user['id'], "email": user['email'], "role": user['role']}
        )
        
        return {
            "access_token": access_token,
            "token_type": "bearer"
        }
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/auth/logout")
async def logout(request: RefreshTokenRequest):
    """
    Logout by invalidating refresh token
    """
    try:
        db.delete_refresh_token(request.refresh_token)
        return {"message": "Successfully logged out"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/auth/me", response_model=UserResponse)
async def get_current_user(user_id: str = Depends(get_current_user_id)):
    """
    Get current user profile
    """
    try:
        user = db.get_user_by_id(user_id)
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        return UserResponse(
            id=user['id'],
            email=user['email'],
            full_name=user['full_name'],
            role=user['role'],
            phone=user['phone'],
            created_at=user['created_at'],
            is_active=bool(user['is_active'])
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ===== API Endpoints =====
@app.get("/")
def read_root():
    return {"message": "AI Judge Platform API", "status": "operational", "version": "2.0.0"}

@app.post("/api/cases", response_model=CaseResponse)
def create_case(case: CaseCreate, user_id: str = Depends(get_current_user_id)):
    """Create a new case (requires authentication)"""
    try:
        case_number = generate_case_number(case.category)
        
        case_data = db.create_case(
            user_id=user_id,
            case_number=case_number,
            category=case.category,
            claimant_name=case.claimant_name,
            claimant_email=case.claimant_email,
            respondent_name=case.respondent_name,
            respondent_email=case.respondent_email,
            description=case.description,
            dispute_amount=case.dispute_amount
        )
        
        return CaseResponse(**case_data)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/cases/{case_id}/evidence")
async def upload_evidence(
    case_id: str, 
    file: UploadFile = File(...),
    user_id: str = Depends(get_current_user_id)
):
    """Upload evidence for a case (requires authentication)"""
    try:
        # Verify case exists and user owns it
        case = db.get_case_by_id(case_id)
        if not case:
            raise HTTPException(status_code=404, detail="Case not found")
        
        if not db.verify_case_ownership(case_id, user_id):
            raise HTTPException(status_code=403, detail="Not authorized to upload evidence for this case")
        
        conn = get_db_connection()
        
        # Save file
        file_id = str(uuid.uuid4())
        file_extension = os.path.splitext(file.filename)[1]
        file_path = f"uploads/{file_id}{file_extension}"
        
        with open(file_path, "wb") as f:
            content = await file.read()
            f.write(content)
        
        # Store in database
        conn.execute('''INSERT INTO evidence 
                        (id, case_id, file_name, file_path, file_type, uploaded_at)
                        VALUES (?, ?, ?, ?, ?, ?)''',
                     (file_id, case_id, file.filename, file_path, 
                      file.content_type, datetime.now().isoformat()))
        conn.commit()
        conn.close()
        
        return {"id": file_id, "filename": file.filename, "status": "uploaded"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/cases")
def get_cases(
    status: Optional[str] = None,
    user_id: str = Depends(get_current_user_id)
):
    """Get user's cases with optional status filter (requires authentication)"""
    try:
        # Get user to check role
        user = db.get_user_by_id(user_id)
        
        # Admins and judges can see all cases
        if user['role'] in ['admin', 'judge']:
            cases = db.get_all_cases(status=status)
        else:
            # Regular users see only their cases
            cases = db.get_user_cases(user_id=user_id, status=status)
        
        return cases
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/cases/{case_id}")
def get_case(case_id: str, user_id: str = Depends(get_current_user_id)):
    """Get case details (requires authentication)"""
    try:
        # Get user to check role
        user = db.get_user_by_id(user_id)
        
        conn = get_db_connection()
        case = conn.execute('SELECT * FROM cases WHERE id = ?', (case_id,)).fetchone()
        
        if not case:
            raise HTTPException(status_code=404, detail="Case not found")
        
        # Verify ownership unless admin/judge
        if user['role'] not in ['admin', 'judge']:
            if not db.verify_case_ownership(case_id, user_id):
                raise HTTPException(status_code=403, detail="Not authorized to view this case")
        
        # Get evidence
        evidence = conn.execute('SELECT * FROM evidence WHERE case_id = ?', 
                               (case_id,)).fetchall()
        
        # Get analysis
        analysis = conn.execute('SELECT * FROM analysis WHERE case_id = ?', 
                               (case_id,)).fetchone()
        
        # Get judgment
        judgment = conn.execute('SELECT * FROM judgments WHERE case_id = ?', 
                               (case_id,)).fetchone()
        
        conn.close()
        
        result = dict(case)
        result['evidence'] = [dict(e) for e in evidence]
        result['analysis'] = dict(analysis) if analysis else None
        result['judgment'] = dict(judgment) if judgment else None
        
        return result
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/cases/{case_id}/analyze")
async def analyze_case_endpoint(case_id: str, user_id: str = Depends(get_current_user_id)):
    """Trigger AI analysis for a case (requires authentication)"""
    try:
        # Get user to check role
        user = db.get_user_by_id(user_id)
        
        # Verify ownership unless admin/judge
        if user['role'] not in ['admin', 'judge']:
            if not db.verify_case_ownership(case_id, user_id):
                raise HTTPException(status_code=403, detail="Not authorized to analyze this case")
        
        conn = get_db_connection()
        case = conn.execute('SELECT * FROM cases WHERE id = ?', (case_id,)).fetchone()
        
        if not case:
            raise HTTPException(status_code=404, detail="Case not found")
        
        # Get evidence
        evidence = conn.execute('SELECT * FROM evidence WHERE case_id = ?', 
                               (case_id,)).fetchall()
        evidence_list = [dict(e) for e in evidence]
        
        # Prepare case data
        case_data = dict(case)
        
        # Update status
        conn.execute('UPDATE cases SET status = ?, updated_at = ? WHERE id = ?',
                    ("Under Analysis", datetime.now().isoformat(), case_id))
        conn.commit()
        conn.close()
        
        # Perform analysis
        analysis_id = await analyze_case(case_id, case_data, evidence_list)
        
        return {"status": "analysis_complete", "analysis_id": analysis_id}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/cases/{case_id}/judge")
async def generate_judgment_endpoint(case_id: str, user_id: str = Depends(get_current_user_id)):
    """Generate AI judgment for a case (requires authentication)"""
    try:
        # Get user to check role
        user = db.get_user_by_id(user_id)
        
        # Verify ownership unless admin/judge
        if user['role'] not in ['admin', 'judge']:
            if not db.verify_case_ownership(case_id, user_id):
                raise HTTPException(status_code=403, detail="Not authorized to request judgment for this case")
        
        conn = get_db_connection()
        case = conn.execute('SELECT * FROM cases WHERE id = ?', (case_id,)).fetchone()
        
        if not case:
            raise HTTPException(status_code=404, detail="Case not found")
        
        # Check if analysis exists
        analysis = conn.execute('SELECT * FROM analysis WHERE case_id = ?', 
                               (case_id,)).fetchone()
        if not analysis:
            raise HTTPException(status_code=400, 
                              detail="Case must be analyzed before judgment")
        
        # Get evidence
        evidence = conn.execute('SELECT * FROM evidence WHERE case_id = ?', 
                               (case_id,)).fetchall()
        evidence_list = [dict(e) for e in evidence]
        
        # Prepare data
        case_data = dict(case)
        analysis_data = dict(analysis)
        
        # Update status
        conn.execute('UPDATE cases SET status = ?, updated_at = ? WHERE id = ?',
                    ("Judgment Issued", datetime.now().isoformat(), case_id))
        conn.commit()
        conn.close()
        
        # Generate judgment
        judgment_id = await generate_judgment(case_id, case_data, analysis_data, evidence_list)
        
        return {"status": "judgment_issued", "judgment_id": judgment_id}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/statistics")
def get_statistics(user_id: str = Depends(require_admin)):
    """Get platform statistics (admin only)"""
    try:
        return db.get_statistics()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ===== Payment Endpoints =====

@app.get("/api/payments/pricing")
def get_pricing_tiers():
    """Get available pricing tiers"""
    return {
        "tiers": list(PRICING_TIERS.values()),
        "gateways": payment_service.get_available_gateways()
    }

@app.post("/api/payments/create", response_model=PaymentResponse)
async def create_payment(
    payment_data: PaymentCreate,
    user_id: str = Depends(get_current_user_id)
):
    """Create a new payment for a case"""
    try:
        # Verify case exists and user owns it
        case = db.get_case_by_id(payment_data.case_id)
        if not case:
            raise HTTPException(status_code=404, detail="Case not found")
        
        if not db.verify_case_ownership(payment_data.case_id, user_id):
            raise HTTPException(status_code=403, detail="Not authorized for this case")
        
        # Check if payment already exists for this case
        existing_payment = db.get_payment_by_case(payment_data.case_id)
        if existing_payment and existing_payment['status'] in ['completed', 'escrowed']:
            raise HTTPException(status_code=400, detail="Payment already exists for this case")
        
        # Validate pricing tier
        if payment_data.pricing_tier not in PRICING_TIERS:
            raise HTTPException(status_code=400, detail="Invalid pricing tier")
        
        tier_info = PRICING_TIERS[payment_data.pricing_tier]
        
        # Validate amount matches tier
        if payment_data.amount != tier_info.price:
            raise HTTPException(status_code=400, detail=f"Amount must be {tier_info.price} for {tier_info.name}")
        
        # Create payment order with gateway
        gateway_order = payment_service.create_payment(
            gateway=payment_data.gateway,
            amount=payment_data.amount,
            currency=payment_data.currency,
            metadata={
                "case_id": payment_data.case_id,
                "user_id": user_id,
                "tier": payment_data.pricing_tier
            }
        )
        
        # Save payment to database
        payment = db.create_payment(
            case_id=payment_data.case_id,
            user_id=user_id,
            amount=payment_data.amount,
            currency=payment_data.currency,
            gateway=payment_data.gateway,
            pricing_tier=payment_data.pricing_tier,
            gateway_order_id=gateway_order.get("order_id"),
            payment_url=gateway_order.get("payment_url")
        )
        
        return PaymentResponse(
            id=payment['id'],
            case_id=payment['case_id'],
            user_id=payment['user_id'],
            amount=payment['amount'],
            currency=payment['currency'],
            gateway=payment['gateway'],
            status=payment['status'],
            transaction_id=payment.get('transaction_id'),
            gateway_order_id=payment.get('gateway_order_id'),
            payment_url=payment.get('payment_url'),
            created_at=payment['created_at'],
            updated_at=payment['updated_at'],
            escrow_released=bool(payment.get('escrow_released', 0))
        )
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/payments/verify")
async def verify_payment(
    payment_verify: PaymentVerify,
    user_id: str = Depends(get_current_user_id)
):
    """Verify payment from gateway"""
    try:
        # Get payment
        payment = db.get_payment_by_id(payment_verify.payment_id)
        if not payment:
            raise HTTPException(status_code=404, detail="Payment not found")
        
        # Verify ownership
        if payment['user_id'] != user_id:
            raise HTTPException(status_code=403, detail="Not authorized")
        
        # Verify with gateway
        is_valid = payment_service.verify_payment(
            gateway=payment_verify.gateway,
            payment_data={
                "razorpay_order_id": payment.get('gateway_order_id'),
                "razorpay_payment_id": payment_verify.transaction_id,
                "razorpay_signature": payment_verify.signature
            } if payment_verify.gateway == "razorpay" else payment_verify.metadata or {}
        )
        
        if not is_valid:
            raise HTTPException(status_code=400, detail="Payment verification failed")
        
        # Update payment status
        db.update_payment_status(payment_verify.payment_id, "completed", payment_verify.transaction_id)
        
        # Create escrow if payment is completed
        case = db.get_case_by_id(payment['case_id'])
        if case and payment['amount'] >= 100:  # Escrow for payments >= $100
            db.create_escrow(payment_verify.payment_id, payment['case_id'], payment['amount'])
        
        # Update case status to enable AI analysis
        db.update_case_status(payment['case_id'], "Payment Verified - Ready for Analysis")
        
        return {
            "status": "verified",
            "payment_id": payment_verify.payment_id,
            "message": "Payment verified successfully"
        }
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/payments/{payment_id}")
def get_payment(
    payment_id: str,
    user_id: str = Depends(get_current_user_id)
):
    """Get payment details"""
    try:
        payment = db.get_payment_by_id(payment_id)
        if not payment:
            raise HTTPException(status_code=404, detail="Payment not found")
        
        # Check authorization
        user = db.get_user_by_id(user_id)
        if user['role'] not in ['admin', 'judge'] and payment['user_id'] != user_id:
            raise HTTPException(status_code=403, detail="Not authorized")
        
        # Get transactions
        transactions = db.get_payment_transactions(payment_id)
        
        return {
            **payment,
            "transactions": transactions
        }
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/payments/case/{case_id}")
def get_case_payment(
    case_id: str,
    user_id: str = Depends(get_current_user_id)
):
    """Get payment for a specific case"""
    try:
        # Verify case access
        case = db.get_case_by_id(case_id)
        if not case:
            raise HTTPException(status_code=404, detail="Case not found")
        
        user = db.get_user_by_id(user_id)
        if user['role'] not in ['admin', 'judge'] and not db.verify_case_ownership(case_id, user_id):
            raise HTTPException(status_code=403, detail="Not authorized")
        
        payment = db.get_payment_by_case(case_id)
        if not payment:
            return {"message": "No payment found for this case"}
        
        return payment
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/payments/escrow/release")
async def release_escrow(
    escrow_data: EscrowRelease,
    user_id: str = Depends(require_judge)
):
    """Release escrow funds (judge/admin only)"""
    try:
        # Get payment
        payment = db.get_payment_by_id(escrow_data.payment_id)
        if not payment:
            raise HTTPException(status_code=404, detail="Payment not found")
        
        if payment['status'] != 'escrowed':
            raise HTTPException(status_code=400, detail="Payment is not in escrow")
        
        # Calculate release amount
        total_amount = payment['amount']
        if escrow_data.release_to == "split":
            if escrow_data.split_percentage is None:
                raise HTTPException(status_code=400, detail="Split percentage required for split release")
            release_amount = total_amount
        else:
            release_amount = total_amount
        
        # Release escrow
        db.release_escrow(
            payment_id=escrow_data.payment_id,
            release_to=escrow_data.release_to,
            amount=release_amount,
            reason=escrow_data.reason
        )
        
        return {
            "status": "released",
            "payment_id": escrow_data.payment_id,
            "released_to": escrow_data.release_to,
            "amount": release_amount,
            "reason": escrow_data.reason
        }
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/payments/refund")
async def create_refund(
    refund_data: RefundRequest,
    user_id: str = Depends(require_admin)
):
    """Create a refund (admin only)"""
    try:
        # Get payment
        payment = db.get_payment_by_id(refund_data.payment_id)
        if not payment:
            raise HTTPException(status_code=404, detail="Payment not found")
        
        if payment['status'] not in ['completed', 'escrowed']:
            raise HTTPException(status_code=400, detail="Payment cannot be refunded")
        
        # Create refund with gateway
        refund_amount = refund_data.amount or payment['amount']
        
        refund_result = payment_service.create_refund(
            gateway=payment['gateway'],
            transaction_id=payment['transaction_id'],
            amount=refund_amount
        )
        
        # Update payment status
        db.update_payment_status(refund_data.payment_id, "refunded")
        
        # Add transaction record
        trans_id = str(uuid.uuid4())
        conn = db.get_connection()
        conn.execute('''INSERT INTO payment_transactions
                       (id, payment_id, action, amount, status, details, created_at)
                       VALUES (?, ?, ?, ?, ?, ?, ?)''',
                    (trans_id, refund_data.payment_id, "refunded", refund_amount, "refunded",
                     json.dumps({"reason": refund_data.reason, "refund_id": refund_result.get("refund_id")}),
                     datetime.utcnow().isoformat()))
        conn.commit()
        conn.close()
        
        return {
            "status": "refunded",
            "payment_id": refund_data.payment_id,
            "amount": refund_amount,
            "refund_id": refund_result.get("refund_id"),
            "reason": refund_data.reason
        }
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ===== PHASE 4: VIRTUAL COURTROOM ENDPOINTS =====

@app.post("/api/courtroom/sessions", response_model=SessionResponse)
async def create_courtroom_session(
    session_data: SessionCreate,
    user_id: str = Depends(require_authenticated)
):
    """Create a virtual courtroom session (Enterprise tier only)"""
    try:
        # Verify case exists and user has access
        case = db.get_case_by_id(session_data.case_id)
        if not case:
            raise HTTPException(status_code=404, detail="Case not found")
        
        if case['user_id'] != user_id:
            raise HTTPException(status_code=403, detail="Not authorized for this case")
        
        # Check if user has paid for Enterprise tier
        payment = db.get_payment_by_case(session_data.case_id)
        if not payment or payment['pricing_tier'] != "enterprise":
            raise HTTPException(
                status_code=403,
                detail="Virtual Courtroom is only available for Enterprise tier ($1,999)"
            )
        
        # Create session with courtroom service
        session_response = courtroom_service.create_session(
            case_id=session_data.case_id,
            case_number=case['case_number'],
            session_create=session_data
        )
        
        # Save to database
        db_session = db.create_courtroom_session(
            case_id=session_data.case_id,
            room_name=session_response.room_name,
            room_url=session_response.room_url,
            title=session_response.title,
            description=session_response.description,
            scheduled_time=session_response.scheduled_time.isoformat() if session_response.scheduled_time else None,
            duration_minutes=session_response.duration_minutes
        )
        
        return SessionResponse(**{**session_response.dict(), **db_session})
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/courtroom/sessions/{session_id}/join", response_model=ParticipantToken)
async def join_courtroom_session(
    session_id: str,
    participant_data: ParticipantJoin,
    user_id: str = Depends(require_authenticated)
):
    """Join a virtual courtroom session"""
    try:
        # Verify session exists
        session = db.get_courtroom_session(session_id)
        if not session:
            raise HTTPException(status_code=404, detail="Session not found")
        
        # Verify case access
        case = db.get_case_by_id(session['case_id'])
        if case['user_id'] != user_id and participant_data.role != "observer":
            raise HTTPException(status_code=403, detail="Not authorized")
        
        # Generate participant token
        token = courtroom_service.generate_participant_token(
            session_id=session_id,
            room_name=session['room_name'],
            participant=participant_data
        )
        
        # Add participant to database
        db.add_session_participant(
            session_id=session_id,
            user_id=participant_data.user_id,
            role=participant_data.role.value,
            display_name=participant_data.display_name
        )
        
        return token
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/courtroom/sessions/{session_id}/control")
async def control_session(
    session_id: str,
    control_data: SessionControl,
    user_id: str = Depends(require_authenticated)
):
    """Start, stop, or pause a courtroom session"""
    try:
        # Verify session and access
        session = db.get_courtroom_session(session_id)
        if not session:
            raise HTTPException(status_code=404, detail="Session not found")
        
        case = db.get_case_by_id(session['case_id'])
        if case['user_id'] != user_id:
            raise HTTPException(status_code=403, detail="Not authorized")
        
        # Process control action
        if control_data.action == "start":
            result = courtroom_service.start_session(session_id, session['room_name'])
            db.update_session_status(session_id, "in_progress")
        
        elif control_data.action == "stop":
            result = courtroom_service.end_session(session_id, session['room_name'])
            db.update_session_status(
                session_id,
                "completed",
                recording_url=result.get("recording_url")
            )
        
        elif control_data.action == "pause":
            db.update_session_status(session_id, "waiting")
            result = {"status": "paused", "session_id": session_id}
        
        elif control_data.action == "resume":
            db.update_session_status(session_id, "in_progress")
            result = {"status": "resumed", "session_id": session_id}
        
        else:
            raise HTTPException(status_code=400, detail="Invalid action")
        
        return result
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/courtroom/sessions/{session_id}")
async def get_session_details(
    session_id: str,
    user_id: str = Depends(require_authenticated)
):
    """Get courtroom session details"""
    try:
        session = db.get_courtroom_session(session_id)
        if not session:
            raise HTTPException(status_code=404, detail="Session not found")
        
        # Get participants
        participants = db.get_session_participants(session_id)
        
        # Get chat messages
        chat_messages = db.get_session_chat(session_id)
        
        return {
            "session": session,
            "participants": participants,
            "chat_messages": chat_messages
        }
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/courtroom/sessions/case/{case_id}")
async def get_case_sessions(
    case_id: str,
    user_id: str = Depends(require_authenticated)
):
    """Get all courtroom sessions for a case"""
    try:
        # Verify case access
        case = db.get_case_by_id(case_id)
        if not case:
            raise HTTPException(status_code=404, detail="Case not found")
        
        if case['user_id'] != user_id:
            raise HTTPException(status_code=403, detail="Not authorized")
        
        sessions = db.get_case_sessions(case_id)
        return {"sessions": sessions}
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/courtroom/sessions/{session_id}/recording")
async def get_session_recording(
    session_id: str,
    user_id: str = Depends(require_authenticated)
):
    """Get session recording"""
    try:
        session = db.get_courtroom_session(session_id)
        if not session:
            raise HTTPException(status_code=404, detail="Session not found")
        
        recording = courtroom_service.get_session_recording(session_id, session['room_name'])
        
        if not recording:
            raise HTTPException(status_code=404, detail="Recording not available")
        
        return recording
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ===== PHASE 4: VOICE AI ENDPOINTS =====

@app.post("/api/voice/sessions", response_model=VoiceSessionResponse)
async def create_voice_session(
    session_data: VoiceSessionCreate,
    user_id: str = Depends(require_authenticated)
):
    """Create voice AI session (Enterprise tier only)"""
    try:
        # Check if case-specific and verify access
        if session_data.case_id:
            case = db.get_case_by_id(session_data.case_id)
            if not case:
                raise HTTPException(status_code=404, detail="Case not found")
            
            if case['user_id'] != user_id:
                raise HTTPException(status_code=403, detail="Not authorized")
            
            # Check for Enterprise tier
            payment = db.get_payment_by_case(session_data.case_id)
            if not payment or payment['pricing_tier'] != "enterprise":
                raise HTTPException(
                    status_code=403,
                    detail="Voice AI Assistant is only available for Enterprise tier ($1,999)"
                )
        
        # Create session
        voice_session = voice_ai_service.create_session(session_data)
        
        # Save to database
        db_session = db.create_voice_session(
            user_id=session_data.user_id,
            case_id=session_data.case_id,
            mode=session_data.mode.value,
            language=session_data.language,
            voice_model=session_data.voice_model.value
        )
        
        return VoiceSessionResponse(**{**voice_session.dict(), **db_session})
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/voice/transcribe", response_model=VoiceTranscript)
async def transcribe_audio(
    voice_input: VoiceInput,
    user_id: str = Depends(require_authenticated)
):
    """Transcribe audio to text (Speech-to-Text)"""
    try:
        # Verify session exists
        session = db.get_voice_session(voice_input.session_id)
        if not session:
            raise HTTPException(status_code=404, detail="Session not found")
        
        if session['user_id'] != user_id:
            raise HTTPException(status_code=403, detail="Not authorized")
        
        # Transcribe audio
        transcript = voice_ai_service.transcribe_audio(voice_input)
        
        # Save message to database
        db.add_voice_message(
            session_id=voice_input.session_id,
            role="user",
            text=transcript.text,
            confidence=transcript.confidence
        )
        
        return transcript
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/voice/query", response_model=LegalQueryResponse)
async def process_voice_query(
    query_data: LegalQueryRequest,
    user_id: str = Depends(require_authenticated)
):
    """Process legal query with AI (with RAG)"""
    try:
        # Verify session
        session = db.get_voice_session(query_data.session_id)
        if not session:
            raise HTTPException(status_code=404, detail="Session not found")
        
        if session['user_id'] != user_id:
            raise HTTPException(status_code=403, detail="Not authorized")
        
        # Get case context if requested
        case_context = None
        if query_data.include_case_context and query_data.case_id:
            case = db.get_case_by_id(query_data.case_id)
            if case:
                case_context = {
                    "category": case['category'],
                    "status": case['status'],
                    "description": case['description']
                }
        
        # Process query with AI
        ai_response = voice_ai_service.process_legal_query(query_data, case_context)
        
        # Save AI response message
        db.add_voice_message(
            session_id=query_data.session_id,
            role="assistant",
            text=ai_response.response,
            audio_url=ai_response.audio_url,
            confidence=ai_response.confidence
        )
        
        return ai_response
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/voice/synthesize", response_model=VoiceResponse)
async def synthesize_speech(
    text: str,
    voice_model: VoiceModel = VoiceModel.JUDGE_AI_VOICE,
    user_id: str = Depends(require_authenticated)
):
    """Convert text to speech (Text-to-Speech)"""
    try:
        voice_response = voice_ai_service.synthesize_speech(text, voice_model)
        return voice_response
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/voice/sessions/{session_id}")
async def get_voice_session_details(
    session_id: str,
    user_id: str = Depends(require_authenticated)
):
    """Get voice session details with messages"""
    try:
        session = db.get_voice_session(session_id)
        if not session:
            raise HTTPException(status_code=404, detail="Session not found")
        
        if session['user_id'] != user_id:
            raise HTTPException(status_code=403, detail="Not authorized")
        
        # Get messages
        messages = db.get_voice_messages(session_id)
        
        return {
            "session": session,
            "messages": messages
        }
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/voice/sessions/user/{user_id_param}")
async def get_user_voice_sessions(
    user_id_param: str,
    case_id: Optional[str] = None,
    user_id: str = Depends(require_authenticated)
):
    """Get all voice sessions for user"""
    try:
        if user_id_param != user_id:
            raise HTTPException(status_code=403, detail="Not authorized")
        
        sessions = db.get_user_voice_sessions(user_id, case_id)
        return {"sessions": sessions}
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/voice/sessions/{session_id}/end")
async def end_voice_session(
    session_id: str,
    user_id: str = Depends(require_authenticated)
):
    """End voice session and generate transcript"""
    try:
        session = db.get_voice_session(session_id)
        if not session:
            raise HTTPException(status_code=404, detail="Session not found")
        
        if session['user_id'] != user_id:
            raise HTTPException(status_code=403, detail="Not authorized")
        
        # Get messages
        messages = db.get_voice_messages(session_id)
        voice_messages = [VoiceMessage(**m) for m in messages]
        
        # Generate analysis
        analysis = voice_ai_service.get_session_analysis(session_id, voice_messages)
        
        # Calculate duration
        if session['started_at']:
            start_time = datetime.fromisoformat(session['started_at'])
            duration_seconds = int((datetime.utcnow() - start_time).total_seconds())
        else:
            duration_seconds = 0
        
        # Update session
        db.update_voice_session(
            session_id=session_id,
            status="completed",
            duration_seconds=duration_seconds
        )
        
        # Create transcript
        transcript = db.create_voice_transcript(
            session_id=session_id,
            summary=f"Voice consultation session with {len(voice_messages)} messages",
            key_points=analysis.key_topics,
            legal_issues=analysis.legal_issues_discussed,
            total_duration=duration_seconds
        )
        
        return {
            "status": "completed",
            "session_id": session_id,
            "analysis": analysis,
            "transcript_id": transcript['id']
        }
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/voice/sessions/{session_id}/transcript")
async def get_voice_transcript(
    session_id: str,
    user_id: str = Depends(require_authenticated)
):
    """Get voice session transcript"""
    try:
        session = db.get_voice_session(session_id)
        if not session:
            raise HTTPException(status_code=404, detail="Session not found")
        
        if session['user_id'] != user_id:
            raise HTTPException(status_code=403, detail="Not authorized")
        
        transcript = db.get_voice_transcript(session_id)
        messages = db.get_voice_messages(session_id)
        
        if not transcript:
            raise HTTPException(status_code=404, detail="Transcript not available")
        
        return {
            "transcript": transcript,
            "messages": messages
        }
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
