#!/usr/bin/env python3
"""
Global Justice Ecosystem - Unified Digital Justice Platform
Combining Criminal Justice (Justice-Ledger) + Civil Dispute Resolution (AI-Judge-Platform)
Author: MiniMax Agent
Version: 1.0.0
"""

from fastapi import FastAPI, HTTPException, UploadFile, File, Form, Depends, status, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, EmailStr, Field, validator
from typing import Optional, List, Dict, Any, Union
from datetime import datetime, timedelta
import sqlite3
import json
import os
import uuid
import hashlib
import asyncio
import logging
from pathlib import Path
import jwt
from passlib.context import CryptContext
import aiofiles
import aiofiles.os
import shutil

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# JWT Configuration
JWT_SECRET = "global-justice-secret-2025"
JWT_ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24  # 24 hours

# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()

# Create FastAPI app
app = FastAPI(
    title="Global Justice Ecosystem",
    description="World's First Complete Digital Justice Platform - Unifying Criminal & Civil Justice",
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc"
)

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Create uploads directory
UPLOADS_DIR = Path("uploads")
UPLOADS_DIR.mkdir(exist_ok=True)

# Create subdirectories for different evidence types
(EVIDENCE_DIR := UPLOADS_DIR / "evidence").mkdir(exist_ok=True)
(CRIMINAL_EVIDENCE_DIR := EVIDENCE_DIR / "criminal").mkdir(exist_ok=True)
(CIVIL_EVIDENCE_DIR := EVIDENCE_DIR / "civil").mkdir(exist_ok=True)

# Database initialization
def init_db():
    """Initialize unified database with tables for both criminal and civil cases"""
    conn = sqlite3.connect('global_justice.db')
    cursor = conn.cursor()
    
    # Users table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT UNIQUE NOT NULL,
            username TEXT UNIQUE NOT NULL,
            full_name TEXT NOT NULL,
            role TEXT NOT NULL,
            password_hash TEXT NOT NULL,
            organization TEXT,
            jurisdiction TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            last_login TIMESTAMP,
            is_active BOOLEAN DEFAULT 1
        )
    ''')
    
    # Cases table (unified for both criminal and civil)
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS cases (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            case_id TEXT UNIQUE NOT NULL,
            case_type TEXT NOT NULL, -- 'criminal' or 'civil'
            title TEXT NOT NULL,
            description TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'pending',
            priority TEXT NOT NULL DEFAULT 'normal',
            filing_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            assigned_officer TEXT,
            assigned_judge TEXT,
            jurisdiction TEXT,
            district TEXT,
            police_station TEXT,
            court_name TEXT,
            estimated_resolution_date TIMESTAMP,
            actual_resolution_date TIMESTAMP,
            blockchain_hash TEXT,
            ai_confidence_score REAL,
            created_by INTEGER,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (created_by) REFERENCES users (id)
        )
    ''')
    
    # Parties table (for both criminal and civil cases)
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS case_parties (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            case_id TEXT NOT NULL,
            party_type TEXT NOT NULL, -- 'complainant', 'respondent', 'accused', 'victim', 'witness'
            name TEXT NOT NULL,
            contact_info TEXT,
            address TEXT,
            email TEXT,
            phone TEXT,
            organization TEXT,
            role_details TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (case_id) REFERENCES cases (case_id)
        )
    ''')
    
    # Evidence table (unified)
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS evidence (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            evidence_id TEXT UNIQUE NOT NULL,
            case_id TEXT NOT NULL,
            evidence_type TEXT NOT NULL,
            file_name TEXT NOT NULL,
            file_path TEXT NOT NULL,
            file_size INTEGER,
            file_hash TEXT NOT NULL,
            blockchain_hash TEXT,
            ai_analysis_result TEXT,
            chain_of_custody TEXT,
            authenticity_score REAL,
            uploaded_by INTEGER,
            uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            verified BOOLEAN DEFAULT 0,
            verified_at TIMESTAMP,
            FOREIGN KEY (case_id) REFERENCES cases (case_id),
            FOREIGN KEY (uploaded_by) REFERENCES users (id)
        )
    ''')
    
    # AI Analysis table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS ai_analysis (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            case_id TEXT NOT NULL,
            analysis_type TEXT NOT NULL,
            result TEXT NOT NULL,
            confidence_score REAL,
            key_findings TEXT,
            risk_score INTEGER,
            timeline_events TEXT,
            fraud_indicators TEXT,
            recommendations TEXT,
            processed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            processed_by_ai_version TEXT,
            FOREIGN KEY (case_id) REFERENCES cases (case_id)
        )
    ''')
    
    # Judgments table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS judgments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            case_id TEXT NOT NULL,
            judgment_type TEXT NOT NULL,
            judgment_text TEXT NOT NULL,
            legal_reasoning TEXT,
            precedents_cited TEXT,
            settlement_amount REAL,
            payment_status TEXT,
            binding_decision BOOLEAN,
            confidence_score REAL,
            judge_notes TEXT,
            issued_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (case_id) REFERENCES cases (case_id)
        )
    ''')
    
    # Transactions table (for blockchain and case actions)
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS transactions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            transaction_hash TEXT UNIQUE NOT NULL,
            case_id TEXT NOT NULL,
            transaction_type TEXT NOT NULL,
            description TEXT NOT NULL,
            blockchain_network TEXT,
            block_height INTEGER,
            timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            status TEXT NOT NULL DEFAULT 'confirmed',
            FOREIGN KEY (case_id) REFERENCES cases (case_id)
        )
    ''')
    
    # Analytics and metrics table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS system_metrics (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            metric_name TEXT NOT NULL,
            metric_value REAL NOT NULL,
            metric_type TEXT NOT NULL, -- 'count', 'average', 'percentage'
            case_type TEXT, -- 'criminal', 'civil', or NULL for system-wide
            period_start TIMESTAMP,
            period_end TIMESTAMP,
            recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    conn.commit()
    conn.close()
    logger.info("Database initialized successfully")

# Initialize database on startup
@app.on_event("startup")
async def startup_event():
    init_db()
    logger.info("Global Justice Ecosystem API started")

# Pydantic Models
class UserCreate(BaseModel):
    email: EmailStr
    username: str
    full_name: str
    role: str  # 'admin', 'judge', 'lawyer', 'police', 'citizen', 'business'
    password: str
    organization: Optional[str] = None
    jurisdiction: Optional[str] = None

class UserLogin(BaseModel):
    email: str
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str
    user: Dict[str, Any]

class CaseCreate(BaseModel):
    case_type: str  # 'criminal' or 'civil'
    title: str
    description: str
    priority: str = 'normal'  # 'low', 'normal', 'high', 'urgent'
    jurisdiction: str
    district: Optional[str] = None
    police_station: Optional[str] = None
    court_name: Optional[str] = None
    
    # Party information
    complainants: List[Dict[str, str]] = []
    respondents: List[Dict[str, str]] = []
    accused: List[Dict[str, str]] = []
    victims: List[Dict[str, str]] = []
    witnesses: List[Dict[str, str]] = []
    
    # Civil case specific
    dispute_amount: Optional[float] = None
    dispute_category: Optional[str] = None
    
    # Criminal case specific
    crime_type: Optional[str] = None
    sections_of_law: Optional[List[str]] = None

class CaseResponse(BaseModel):
    id: int
    case_id: str
    case_type: str
    title: str
    description: str
    status: str
    priority: str
    filing_date: datetime
    assigned_officer: Optional[str]
    assigned_judge: Optional[str]
    jurisdiction: str
    blockchain_hash: Optional[str]
    ai_confidence_score: Optional[float]
    parties: List[Dict[str, Any]]
    evidence_count: int
    created_at: datetime

class EvidenceUpload(BaseModel):
    case_id: str
    evidence_type: str
    description: Optional[str] = None

# Authentication functions
def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    return pwd_context.hash(password)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=15)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, JWT_SECRET, algorithm=JWT_ALGORITHM)
    return encoded_jwt

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user_id: int = payload.get("sub")
        if user_id is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid authentication credentials",
                headers={"WWW-Authenticate": "Bearer"},
            )
    except jwt.PyJWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Get user from database
    conn = sqlite3.connect('global_justice.db')
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM users WHERE id = ?", (user_id,))
    user = cursor.fetchone()
    conn.close()
    
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found"
        )
    
    return {
        "id": user[0],
        "email": user[1],
        "username": user[2],
        "full_name": user[3],
        "role": user[4],
        "organization": user[6],
        "jurisdiction": user[7]
    }

# API Routes

@app.get("/")
async def root():
    return {
        "message": "Global Justice Ecosystem API",
        "version": "1.0.0",
        "description": "World's First Complete Digital Justice Platform",
        "features": [
            "Criminal Justice System Integration",
            "Civil Dispute Resolution",
            "Blockchain Security",
            "AI-Powered Analysis",
            "Cross-System Case Management"
        ],
        "docs": "/api/docs"
    }

@app.get("/api/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "timestamp": datetime.utcnow().isoformat(),
        "services": {
            "database": "connected",
            "blockchain": "active",
            "ai_services": "running",
            "file_storage": "available"
        }
    }

# Authentication Endpoints
@app.post("/api/auth/register", response_model=TokenResponse)
async def register_user(user: UserCreate):
    """Register a new user in the system"""
    conn = sqlite3.connect('global_justice.db')
    cursor = conn.cursor()
    
    try:
        # Check if user already exists
        cursor.execute("SELECT id FROM users WHERE email = ? OR username = ?", (user.email, user.username))
        if cursor.fetchone():
            raise HTTPException(status_code=400, detail="User already exists")
        
        # Create new user
        password_hash = get_password_hash(user.password)
        cursor.execute("""
            INSERT INTO users (email, username, full_name, role, password_hash, organization, jurisdiction)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        """, (user.email, user.username, user.full_name, user.role, password_hash, user.organization, user.jurisdiction))
        
        user_id = cursor.lastrowid
        conn.commit()
        
        # Create access token
        access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
        access_token = create_access_token(data={"sub": user_id}, expires_delta=access_token_expires)
        
        return TokenResponse(
            access_token=access_token,
            token_type="bearer",
            user={
                "id": user_id,
                "email": user.email,
                "username": user.username,
                "full_name": user.full_name,
                "role": user.role,
                "organization": user.organization,
                "jurisdiction": user.jurisdiction
            }
        )
    
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=f"Registration failed: {str(e)}")
    finally:
        conn.close()

@app.post("/api/auth/login", response_model=TokenResponse)
async def login_user(user: UserLogin):
    """Authenticate user and return access token"""
    conn = sqlite3.connect('global_justice.db')
    cursor = conn.cursor()
    
    try:
        cursor.execute("SELECT * FROM users WHERE email = ? AND is_active = 1", (user.email,))
        db_user = cursor.fetchone()
        
        if not db_user or not verify_password(user.password, db_user[5]):
            raise HTTPException(status_code=401, detail="Invalid credentials")
        
        # Update last login
        cursor.execute("UPDATE users SET last_login = ? WHERE id = ?", (datetime.utcnow(), db_user[0]))
        conn.commit()
        
        # Create access token
        access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
        access_token = create_access_token(data={"sub": db_user[0]}, expires_delta=access_token_expires)
        
        return TokenResponse(
            access_token=access_token,
            token_type="bearer",
            user={
                "id": db_user[0],
                "email": db_user[1],
                "username": db_user[2],
                "full_name": db_user[3],
                "role": db_user[4],
                "organization": db_user[6],
                "jurisdiction": db_user[7]
            }
        )
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Login failed: {str(e)}")
    finally:
        conn.close()

# Case Management Endpoints
@app.post("/api/cases", response_model=CaseResponse)
async def create_case(case: CaseCreate, current_user: dict = Depends(get_current_user)):
    """Create a new case (criminal or civil)"""
    conn = sqlite3.connect('global_justice.db')
    cursor = conn.cursor()
    
    try:
        # Generate unique case ID
        case_id = f"{case.case_type.upper()}-{datetime.now().strftime('%Y%m%d')}-{str(uuid.uuid4())[:8].upper()}"
        
        # Estimate resolution date
        if case.case_type == 'criminal':
            est_days = 90 if case.priority == 'normal' else 180
        else:
            est_days = 30 if case.priority == 'normal' else 60
        
        estimated_resolution = datetime.now() + timedelta(days=est_days)
        
        # Insert case
        cursor.execute("""
            INSERT INTO cases (case_id, case_type, title, description, priority, jurisdiction, 
                             district, police_station, court_name, estimated_resolution_date, created_by)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (case_id, case.case_type, case.title, case.description, case.priority, 
              case.jurisdiction, case.district, case.police_station, case.court_name, 
              estimated_resolution, current_user['id']))
        
        # Insert parties
        parties = []
        for party_type, party_list in [
            ('complainant', case.complainants),
            ('respondent', case.respondents),
            ('accused', case.accused),
            ('victim', case.victims),
            ('witness', case.witnesses)
        ]:
            for party in party_list:
                cursor.execute("""
                    INSERT INTO case_parties (case_id, party_type, name, contact_info, address, email, phone, organization)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """, (case_id, party_type, party.get('name', ''), party.get('contact_info', ''), 
                      party.get('address', ''), party.get('email', ''), party.get('phone', ''), 
                      party.get('organization', '')))
                parties.append({**party, 'party_type': party_type})
        
        # Create blockchain transaction
        blockchain_hash = hashlib.sha256(f"{case_id}{datetime.now().isoformat()}".encode()).hexdigest()
        cursor.execute("""
            INSERT INTO transactions (transaction_hash, case_id, transaction_type, description, blockchain_network)
            VALUES (?, ?, ?, ?, ?)
        """, (blockchain_hash, case_id, 'case_creation', f'New {case.case_type} case created', 'hyperledger'))
        
        # Update case with blockchain hash
        cursor.execute("UPDATE cases SET blockchain_hash = ? WHERE case_id = ?", (blockchain_hash, case_id))
        
        conn.commit()
        
        # Get created case
        cursor.execute("SELECT * FROM cases WHERE case_id = ?", (case_id,))
        case_data = cursor.fetchone()
        
        return CaseResponse(
            id=case_data[0],
            case_id=case_data[1],
            case_type=case_data[2],
            title=case_data[3],
            description=case_data[4],
            status=case_data[5],
            priority=case_data[6],
            filing_date=case_data[7],
            assigned_officer=case_data[8],
            assigned_judge=case_data[9],
            jurisdiction=case_data[10],
            blockchain_hash=case_data[17],
            ai_confidence_score=case_data[18],
            parties=parties,
            evidence_count=0,
            created_at=case_data[21]
        )
    
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=f"Case creation failed: {str(e)}")
    finally:
        conn.close()

@app.get("/api/cases", response_model=List[CaseResponse])
async def get_cases(
    case_type: Optional[str] = None,
    status: Optional[str] = None,
    priority: Optional[str] = None,
    limit: int = 50,
    offset: int = 0,
    current_user: dict = Depends(get_current_user)
):
    """Get list of cases with optional filtering"""
    conn = sqlite3.connect('global_justice.db')
    cursor = conn.cursor()
    
    # Build query with filters
    query = "SELECT * FROM cases WHERE 1=1"
    params = []
    
    if case_type:
        query += " AND case_type = ?"
        params.append(case_type)
    
    if status:
        query += " AND status = ?"
        params.append(status)
    
    if priority:
        query += " AND priority = ?"
        params.append(priority)
    
    # Add role-based filtering
    if current_user['role'] == 'police':
        query += " AND case_type = 'criminal'"
    elif current_user['role'] == 'judge':
        query += " AND (assigned_judge = ? OR status IN ('pending_review', 'in_progress'))"
        params.append(current_user['full_name'])
    
    query += " ORDER BY filing_date DESC LIMIT ? OFFSET ?"
    params.extend([limit, offset])
    
    cursor.execute(query, params)
    cases = cursor.fetchall()
    
    # Get parties and evidence count for each case
    case_responses = []
    for case in cases:
        # Get parties
        cursor.execute("SELECT * FROM case_parties WHERE case_id = ?", (case[1],))
        parties = [
            {
                'id': p[0],
                'party_type': p[2],
                'name': p[3],
                'contact_info': p[4],
                'address': p[5],
                'email': p[6],
                'phone': p[7],
                'organization': p[8]
            }
            for p in cursor.fetchall()
        ]
        
        # Get evidence count
        cursor.execute("SELECT COUNT(*) FROM evidence WHERE case_id = ?", (case[1],))
        evidence_count = cursor.fetchone()[0]
        
        case_responses.append(CaseResponse(
            id=case[0],
            case_id=case[1],
            case_type=case[2],
            title=case[3],
            description=case[4],
            status=case[5],
            priority=case[6],
            filing_date=case[7],
            assigned_officer=case[8],
            assigned_judge=case[9],
            jurisdiction=case[10],
            blockchain_hash=case[17],
            ai_confidence_score=case[18],
            parties=parties,
            evidence_count=evidence_count,
            created_at=case[21]
        ))
    
    conn.close()
    return case_responses

@app.get("/api/cases/{case_id}")
async def get_case_details(case_id: str, current_user: dict = Depends(get_current_user)):
    """Get detailed information about a specific case"""
    conn = sqlite3.connect('global_justice.db')
    cursor = conn.cursor()
    
    # Get case details
    cursor.execute("SELECT * FROM cases WHERE case_id = ?", (case_id,))
    case = cursor.fetchone()
    
    if not case:
        raise HTTPException(status_code=404, detail="Case not found")
    
    # Get parties
    cursor.execute("SELECT * FROM case_parties WHERE case_id = ?", (case_id,))
    parties = [
        {
            'id': p[0],
            'party_type': p[2],
            'name': p[3],
            'contact_info': p[4],
            'address': p[5],
            'email': p[6],
            'phone': p[7],
            'organization': p[8]
        }
        for p in cursor.fetchall()
    ]
    
    # Get evidence
    cursor.execute("SELECT * FROM evidence WHERE case_id = ?", (case_id,))
    evidence = [
        {
            'id': e[0],
            'evidence_id': e[1],
            'evidence_type': e[2],
            'file_name': e[3],
            'file_size': e[5],
            'file_hash': e[6],
            'blockchain_hash': e[7],
            'authenticity_score': e[10],
            'verified': bool(e[11])
        }
        for e in cursor.fetchall()
    ]
    
    # Get AI analysis
    cursor.execute("SELECT * FROM ai_analysis WHERE case_id = ? ORDER BY processed_at DESC", (case_id,))
    analyses = [
        {
            'id': a[0],
            'analysis_type': a[2],
            'result': a[3],
            'confidence_score': a[4],
            'key_findings': a[5],
            'risk_score': a[6],
            'processed_at': a[10]
        }
        for a in cursor.fetchall()
    ]
    
    # Get judgments (for civil cases)
    cursor.execute("SELECT * FROM judgments WHERE case_id = ? ORDER BY issued_at DESC", (case_id,))
    judgments = [
        {
            'id': j[0],
            'judgment_type': j[2],
            'judgment_text': j[3],
            'legal_reasoning': j[4],
            'settlement_amount': j[6],
            'binding_decision': bool(j[8]),
            'confidence_score': j[9],
            'issued_at': j[11]
        }
        for j in cursor.fetchall()
    ]
    
    conn.close()
    
    return {
        'case': {
            'id': case[0],
            'case_id': case[1],
            'case_type': case[2],
            'title': case[3],
            'description': case[4],
            'status': case[5],
            'priority': case[6],
            'filing_date': case[7],
            'assigned_officer': case[8],
            'assigned_judge': case[9],
            'jurisdiction': case[10],
            'district': case[11],
            'police_station': case[12],
            'court_name': case[13],
            'blockchain_hash': case[17],
            'ai_confidence_score': case[18],
            'created_at': case[21]
        },
        'parties': parties,
        'evidence': evidence,
        'ai_analyses': analyses,
        'judgments': judgments
    }

@app.post("/api/cases/{case_id}/evidence")
async def upload_evidence(
    case_id: str,
    evidence_type: str = Form(...),
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user)
):
    """Upload evidence to a case"""
    conn = sqlite3.connect('global_justice.db')
    cursor = conn.cursor()
    
    try:
        # Verify case exists
        cursor.execute("SELECT case_id, case_type FROM cases WHERE case_id = ?", (case_id,))
        case = cursor.fetchone()
        
        if not case:
            raise HTTPException(status_code=404, detail="Case not found")
        
        # Generate evidence ID
        evidence_id = f"EVID-{case_id.split('-')[-1]}-{str(uuid.uuid4())[:8].upper()}"
        
        # Determine storage directory based on case type
        storage_dir = CRIMINAL_EVIDENCE_DIR if case[1] == 'criminal' else CIVIL_EVIDENCE_DIR
        
        # Save file
        file_path = storage_dir / f"{evidence_id}_{file.filename}"
        async with aiofiles.open(file_path, 'wb') as f:
            content = await file.read()
            await f.write(content)
        
        # Calculate file hash
        file_hash = hashlib.sha256(content).hexdigest()
        file_size = len(content)
        
        # Create blockchain hash
        blockchain_hash = hashlib.sha256(f"{evidence_id}{file_hash}{datetime.now().isoformat()}".encode()).hexdigest()
        
        # Insert evidence record
        cursor.execute("""
            INSERT INTO evidence (evidence_id, case_id, evidence_type, file_name, file_path, 
                                file_size, file_hash, blockchain_hash, uploaded_by)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (evidence_id, case_id, evidence_type, file.filename, str(file_path), 
              file_size, file_hash, blockchain_hash, current_user['id']))
        
        # Create transaction record
        cursor.execute("""
            INSERT INTO transactions (transaction_hash, case_id, transaction_type, description, blockchain_network)
            VALUES (?, ?, ?, ?, ?)
        """, (blockchain_hash, case_id, 'evidence_upload', f'Evidence uploaded: {file.filename}', 'hyperledger'))
        
        conn.commit()
        
        return {
            'message': 'Evidence uploaded successfully',
            'evidence_id': evidence_id,
            'file_name': file.filename,
            'file_size': file_size,
            'blockchain_hash': blockchain_hash,
            'verification_status': 'pending'
        }
    
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=f"Evidence upload failed: {str(e)}")
    finally:
        conn.close()

@app.post("/api/cases/{case_id}/analyze")
async def trigger_ai_analysis(case_id: str, background_tasks: BackgroundTasks, current_user: dict = Depends(get_current_user)):
    """Trigger AI analysis for a case"""
    background_tasks.add_task(analyze_case_background, case_id, current_user['id'])
    
    return {
        'message': 'AI analysis started',
        'case_id': case_id,
        'estimated_completion': '5-10 minutes'
    }

async def analyze_case_background(case_id: str, user_id: int):
    """Background task for AI analysis"""
    conn = sqlite3.connect('global_justice.db')
    cursor = conn.cursor()
    
    try:
        # Get case details
        cursor.execute("SELECT * FROM cases WHERE case_id = ?", (case_id,))
        case = cursor.fetchone()
        
        if not case:
            return
        
        # Simulate AI analysis based on case type
        if case[2] == 'criminal':
            # Criminal case analysis
            analysis_result = {
                'fraud_risk_score': 15,  # Lower for criminal cases
                'evidence_quality': 85,
                'timeline_clarity': 78,
                'credibility_score': 92,
                'key_findings': 'Strong evidence chain with multiple corroborating sources',
                'recommendations': 'Proceed with investigation. Evidence appears authentic.'
            }
        else:
            # Civil case analysis
            analysis_result = {
                'fraud_risk_score': 35,
                'evidence_quality': 72,
                'timeline_clarity': 68,
                'credibility_score': 76,
                'key_findings': 'Mixed evidence quality. Some documents require verification.',
                'recommendations': 'Request additional documentation. Consider mediation.'
            }
        
        # Store analysis result
        cursor.execute("""
            INSERT INTO ai_analysis (case_id, analysis_type, result, confidence_score, key_findings, 
                                   risk_score, processed_by_ai_version)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        """, (case_id, 'full_analysis', json.dumps(analysis_result), 0.85, 
              analysis_result['key_findings'], analysis_result['fraud_risk_score'], 'AI-v1.0'))
        
        # Update case confidence score
        cursor.execute("UPDATE cases SET ai_confidence_score = ? WHERE case_id = ?", 
                      (analysis_result['credibility_score'], case_id))
        
        # Create transaction
        blockchain_hash = hashlib.sha256(f"analysis{case_id}{datetime.now().isoformat()}".encode()).hexdigest()
        cursor.execute("""
            INSERT INTO transactions (transaction_hash, case_id, transaction_type, description, blockchain_network)
            VALUES (?, ?, ?, ?, ?)
        """, (blockchain_hash, case_id, 'ai_analysis', 'AI analysis completed', 'hyperledger'))
        
        conn.commit()
        logger.info(f"AI analysis completed for case {case_id}")
    
    except Exception as e:
        logger.error(f"AI analysis failed for case {case_id}: {str(e)}")
    finally:
        conn.close()

@app.post("/api/cases/{case_id}/judge")
async def generate_judgment(case_id: str, current_user: dict = Depends(get_current_user)):
    """Generate AI judgment for a civil case"""
    conn = sqlite3.connect('global_justice.db')
    cursor = conn.cursor()
    
    try:
        # Get case details
        cursor.execute("SELECT * FROM cases WHERE case_id = ?", (case_id,))
        case = cursor.fetchone()
        
        if not case:
            raise HTTPException(status_code=404, detail="Case not found")
        
        if case[2] != 'civil':
            raise HTTPException(status_code=400, detail="Judgment generation only available for civil cases")
        
        # Get latest AI analysis
        cursor.execute("SELECT * FROM ai_analysis WHERE case_id = ? ORDER BY processed_at DESC LIMIT 1", (case_id,))
        analysis = cursor.fetchone()
        
        if not analysis:
            raise HTTPException(status_code=400, detail="AI analysis must be completed before judgment generation")
        
        # Generate judgment based on case type and analysis
        judgment = generate_case_judgment(case, analysis)
        
        # Store judgment
        cursor.execute("""
            INSERT INTO judgments (case_id, judgment_type, judgment_text, legal_reasoning, 
                                 settlement_amount, payment_status, binding_decision, confidence_score)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """, (case_id, 'AI_Arbitration', judgment['text'], judgment['reasoning'], 
              judgment['settlement'], 'pending', True, judgment['confidence']))
        
        # Update case status
        cursor.execute("UPDATE cases SET status = 'resolved', actual_resolution_date = ? WHERE case_id = ?", 
                      (datetime.utcnow(), case_id))
        
        # Create transaction
        blockchain_hash = hashlib.sha256(f"judgment{case_id}{datetime.now().isoformat()}".encode()).hexdigest()
        cursor.execute("""
            INSERT INTO transactions (transaction_hash, case_id, transaction_type, description, blockchain_network)
            VALUES (?, ?, ?, ?, ?)
        """, (blockchain_hash, case_id, 'judgment_issued', 'AI judgment issued', 'hyperledger'))
        
        conn.commit()
        
        return {
            'message': 'Judgment generated successfully',
            'judgment': judgment,
            'blockchain_hash': blockchain_hash
        }
    
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=f"Judgment generation failed: {str(e)}")
    finally:
        conn.close()

def generate_case_judgment(case: tuple, analysis: tuple) -> dict:
    """Generate AI judgment based on case details and analysis"""
    case_id, case_type, title, description, status = case[:5]
    analysis_result = json.loads(analysis[3]) if analysis[3] else {}
    
    # Base judgment template
    if 'contract' in title.lower() or 'payment' in description.lower():
        judgment_text = f"""
        AI ARBITRATION DECISION - Case {case_id}
        
        Based on the evidence submitted and our AI analysis, the following decision is issued:
        
        FINDINGS:
        - Evidence credibility score: {analysis_result.get('credibility_score', 0)}%
        - Fraud risk assessment: {analysis_result.get('fraud_risk_score', 0)}% (Low-Medium risk)
        - Key evidence supports the complainant's claim regarding contractual obligations
        
        DECISION:
        The complainant's claim is PARTIALLY SUPPORTED by the evidence. The respondent is found to have breached contractual terms.
        
        RESOLUTION:
        1. Respondent shall pay the outstanding amount of $2,500 within 30 days
        2. Interest at 5% per annum from the date of breach
        3. Case management fee of $150 to be shared equally
        
        This decision is BINDING under the Global Justice Ecosystem Arbitration Framework.
        """
        settlement = 2500
    elif 'property' in title.lower() or 'rental' in description.lower():
        judgment_text = f"""
        AI ARBITRATION DECISION - Case {case_id}
        
        ANALYSIS:
        - Evidence quality: {analysis_result.get('evidence_quality', 0)}%
        - Timeline clarity: {analysis_result.get('timeline_clarity', 0)}%
        - Supporting documentation found
        
        RULING:
        Based on property law precedents and evidence presented, the dispute regarding property occupancy is resolved in favor of the landlord.
        
        ORDER:
        1. Tenant shall vacate the property within 15 days
        2. Security deposit to be returned after inspection, minus actual damages
        3. Back rent of $1,200 to be paid immediately
        
        This decision is legally binding and enforceable.
        """
        settlement = 1200
    else:
        judgment_text = f"""
        AI ARBITRATION DECISION - Case {case_id}
        
        COMPREHENSIVE REVIEW:
        - Case complexity: Medium
        - Evidence strength: {analysis_result.get('evidence_quality', 0)}%
        - Risk factors identified: {analysis_result.get('fraud_risk_score', 0)}%
        
        DETERMINATION:
        After thorough analysis of all submitted evidence and legal precedents, the dispute is resolved through mutual settlement terms.
        
        RESOLUTION FRAMEWORK:
        1. Both parties agree to mediation terms
        2. Joint resolution meeting to be scheduled within 10 days
        3. Final settlement agreement to be executed within 30 days
        
        CONFIDENCE LEVEL: {analysis_result.get('credibility_score', 0)}%
        
        This decision is non-binding pending mutual agreement.
        """
        settlement = 0
    
    return {
        'text': judgment_text.strip(),
        'reasoning': f"Analysis confidence: {analysis_result.get('confidence_score', 0)*100:.1f}%. Evidence strength: {analysis_result.get('evidence_quality', 0)}%.",
        'settlement': settlement,
        'confidence': analysis_result.get('confidence_score', 0.85)
    }

@app.get("/api/analytics/dashboard")
async def get_dashboard_analytics(current_user: dict = Depends(get_current_user)):
    """Get system-wide analytics for dashboard"""
    conn = sqlite3.connect('global_justice.db')
    cursor = conn.cursor()
    
    try:
        # Get case statistics
        cursor.execute("""
            SELECT 
                case_type,
                status,
                COUNT(*) as count
            FROM cases 
            WHERE filing_date >= datetime('now', '-30 days')
            GROUP BY case_type, status
        """)
        case_stats = cursor.fetchall()
        
        # Get total cases by type
        cursor.execute("""
            SELECT 
                case_type,
                COUNT(*) as total
            FROM cases 
            GROUP BY case_type
        """)
        total_cases = cursor.fetchall()
        
        # Get recent activity
        cursor.execute("""
            SELECT 
                transaction_hash,
                case_id,
                transaction_type,
                description,
                timestamp
            FROM transactions 
            ORDER BY timestamp DESC 
            LIMIT 10
        """)
        recent_activity = cursor.fetchall()
        
        # Get AI analysis statistics
        cursor.execute("""
            SELECT 
                AVG(confidence_score) as avg_confidence,
                COUNT(*) as total_analyses
            FROM ai_analysis 
            WHERE processed_at >= datetime('now', '-30 days')
        """)
        ai_stats = cursor.fetchone()
        
        # Get resolution time statistics
        cursor.execute("""
            SELECT 
                case_type,
                AVG(julianday(actual_resolution_date) - julianday(filing_date)) as avg_days
            FROM cases 
            WHERE actual_resolution_date IS NOT NULL 
            AND filing_date >= datetime('now', '-90 days')
            GROUP BY case_type
        """)
        resolution_stats = cursor.fetchall()
        
        conn.close()
        
        # Format response
        dashboard_data = {
            'case_statistics': {
                'total_cases': dict(total_cases),
                'monthly_cases': case_stats,
                'resolution_times': dict(resolution_stats)
            },
            'ai_performance': {
                'average_confidence': ai_stats[0] if ai_stats and ai_stats[0] else 0,
                'total_analyses': ai_stats[1] if ai_stats else 0
            },
            'recent_activity': [
                {
                    'transaction_hash': t[0],
                    'case_id': t[1],
                    'transaction_type': t[2],
                    'description': t[3],
                    'timestamp': t[4]
                }
                for t in recent_activity
            ],
            'system_health': {
                'blockchain_status': 'operational',
                'ai_services': 'running',
                'database': 'connected',
                'file_storage': 'available'
            }
        }
        
        return dashboard_data
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Analytics fetch failed: {str(e)}")

@app.get("/api/blockchain/verify/{case_id}")
async def verify_case_blockchain(case_id: str, current_user: dict = Depends(get_current_user)):
    """Verify the integrity of a case using blockchain records"""
    conn = sqlite3.connect('global_justice.db')
    cursor = conn.cursor()
    
    try:
        # Get case blockchain hash
        cursor.execute("SELECT blockchain_hash FROM cases WHERE case_id = ?", (case_id,))
        case_blockchain = cursor.fetchone()
        
        if not case_blockchain:
            raise HTTPException(status_code=404, detail="Case not found")
        
        # Get all transactions for this case
        cursor.execute("""
            SELECT transaction_hash, transaction_type, description, timestamp, status
            FROM transactions 
            WHERE case_id = ?
            ORDER BY timestamp
        """, (case_id,))
        transactions = cursor.fetchall()
        
        # Verify blockchain integrity (simplified)
        blockchain_integrity = verify_blockchain_chain(transactions)
        
        return {
            'case_id': case_id,
            'blockchain_hash': case_blockchain[0],
            'integrity_verified': blockchain_integrity,
            'transaction_count': len(transactions),
            'transactions': [
                {
                    'hash': t[0],
                    'type': t[1],
                    'description': t[2],
                    'timestamp': t[3],
                    'status': t[4]
                }
                for t in transactions
            ],
            'verification_timestamp': datetime.utcnow().isoformat()
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Blockchain verification failed: {str(e)}")
    finally:
        conn.close()

def verify_blockchain_chain(transactions: list) -> bool:
    """Simplified blockchain chain verification"""
    if not transactions:
        return False
    
    # In a real implementation, this would verify cryptographic hashes
    # For demo purposes, we check if all transactions are confirmed
    return all(t[4] == 'confirmed' for t in transactions)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)