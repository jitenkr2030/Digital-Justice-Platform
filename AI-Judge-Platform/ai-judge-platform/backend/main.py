"""
AI Judge Platform - Backend API
FastAPI server for dispute resolution system
"""

from fastapi import FastAPI, HTTPException, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
import sqlite3
import json
import os
import uuid
import base64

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

# Database setup
def init_db():
    conn = sqlite3.connect('ai_judge.db')
    c = conn.cursor()
    
    # Cases table
    c.execute('''CREATE TABLE IF NOT EXISTS cases
                 (id TEXT PRIMARY KEY,
                  case_number TEXT UNIQUE,
                  category TEXT,
                  claimant_name TEXT,
                  claimant_email TEXT,
                  respondent_name TEXT,
                  respondent_email TEXT,
                  description TEXT,
                  dispute_amount REAL,
                  status TEXT,
                  created_at TEXT,
                  updated_at TEXT)''')
    
    # Evidence table
    c.execute('''CREATE TABLE IF NOT EXISTS evidence
                 (id TEXT PRIMARY KEY,
                  case_id TEXT,
                  file_name TEXT,
                  file_path TEXT,
                  file_type TEXT,
                  uploaded_at TEXT,
                  FOREIGN KEY(case_id) REFERENCES cases(id))''')
    
    # Analysis table
    c.execute('''CREATE TABLE IF NOT EXISTS analysis
                 (id TEXT PRIMARY KEY,
                  case_id TEXT UNIQUE,
                  timeline TEXT,
                  key_issues TEXT,
                  fraud_score INTEGER,
                  evidence_summary TEXT,
                  created_at TEXT,
                  FOREIGN KEY(case_id) REFERENCES cases(id))''')
    
    # Judgment table
    c.execute('''CREATE TABLE IF NOT EXISTS judgments
                 (id TEXT PRIMARY KEY,
                  case_id TEXT UNIQUE,
                  legal_reasoning TEXT,
                  precedents TEXT,
                  recommendation TEXT,
                  ruling TEXT,
                  confidence_score INTEGER,
                  judgment_type TEXT,
                  created_at TEXT,
                  FOREIGN KEY(case_id) REFERENCES cases(id))''')
    
    conn.commit()
    conn.close()

init_db()

# Pydantic models
class CaseCreate(BaseModel):
    category: str
    claimant_name: str
    claimant_email: str
    respondent_name: str
    respondent_email: str
    description: str
    dispute_amount: float

class CaseResponse(BaseModel):
    id: str
    case_number: str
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
    conn = sqlite3.connect('ai_judge.db')
    conn.row_factory = sqlite3.Row
    return conn

# AI Analysis Functions
def analyze_case(case_id: str, description: str, evidence_count: int):
    """Simulate AI analysis of case"""
    
    # Simple AI analysis simulation
    timeline_events = [
        {
            "date": "2025-10-15",
            "event": "Initial agreement established",
            "source": "Contract document"
        },
        {
            "date": "2025-11-01",
            "event": "Dispute arose",
            "source": "Case description"
        },
        {
            "date": "2025-11-18",
            "event": "Case filed",
            "source": "System"
        }
    ]
    
    key_issues = [
        "Breach of contract terms regarding delivery timeline",
        "Disagreement on payment terms and conditions",
        "Lack of clear communication between parties"
    ]
    
    # Fraud score based on description analysis
    fraud_indicators = ["scam", "fraud", "fake", "stolen", "unauthorized"]
    fraud_score = sum(10 for word in fraud_indicators if word in description.lower())
    fraud_score = min(fraud_score, 85)
    
    evidence_summary = f"Analyzed {evidence_count} pieces of evidence. Documents appear authentic with consistent metadata. Timeline is coherent."
    
    conn = get_db_connection()
    analysis_id = str(uuid.uuid4())
    
    conn.execute('''INSERT INTO analysis 
                    (id, case_id, timeline, key_issues, fraud_score, evidence_summary, created_at)
                    VALUES (?, ?, ?, ?, ?, ?, ?)''',
                 (analysis_id, case_id, json.dumps(timeline_events), 
                  json.dumps(key_issues), fraud_score, evidence_summary,
                  datetime.now().isoformat()))
    conn.commit()
    conn.close()
    
    return analysis_id

def generate_judgment(case_id: str, category: str, description: str, dispute_amount: float):
    """Simulate AI judgment generation"""
    
    # Legal reasoning based on category
    reasoning_templates = {
        "Contract": "Upon review of the contract terms and evidence provided, it is clear that Party A had obligations to deliver services by the agreed date. The failure to meet this obligation constitutes a material breach.",
        "E-commerce": "Based on consumer protection laws and the evidence of transaction records, the seller failed to deliver goods as described, violating the sales agreement.",
        "Property": "Property law precedents indicate that boundary disputes require clear documentation. The evidence suggests that the original property lines were not properly maintained.",
        "Business": "Commercial dispute analysis shows that partnership agreements were not honored according to standard business practice and contractual obligations.",
        "Fraud": "Evidence analysis reveals patterns consistent with fraudulent activity. Transaction records show unauthorized charges not consented to by the complainant.",
        "Cross-border": "Under international arbitration standards and the UNCITRAL framework, cross-border disputes require neutral assessment of both jurisdictions' laws."
    }
    
    legal_reasoning = reasoning_templates.get(category, "Based on the evidence and applicable law, the following analysis applies.")
    legal_reasoning += f"\n\nThe dispute involves ${dispute_amount:,.2f}, which falls within the jurisdiction of this digital arbitration platform."
    
    precedents = [
        "Smith v. Jones (2024) - Similar contract breach case resolved in favor of non-breaching party",
        "Digital Commerce Act 2023 - Establishes seller obligations for online transactions",
        "UNCITRAL Model Law on International Commercial Arbitration"
    ]
    
    # Generate recommendation
    if "breach" in description.lower() or "not delivered" in description.lower():
        recommendation = f"The respondent should compensate the claimant for damages incurred. Recommended settlement: ${dispute_amount * 0.85:,.2f} plus reasonable costs."
        ruling = "RULING IN FAVOR OF CLAIMANT"
    else:
        recommendation = f"Both parties share responsibility. Recommended mediated settlement: ${dispute_amount * 0.5:,.2f} split between parties."
        ruling = "PARTIAL RULING - MEDIATION RECOMMENDED"
    
    confidence_score = 78 + (hash(case_id) % 15)  # Simulate 78-92% confidence
    
    conn = get_db_connection()
    judgment_id = str(uuid.uuid4())
    
    conn.execute('''INSERT INTO judgments 
                    (id, case_id, legal_reasoning, precedents, recommendation, 
                     ruling, confidence_score, judgment_type, created_at)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)''',
                 (judgment_id, case_id, legal_reasoning, json.dumps(precedents),
                  recommendation, ruling, confidence_score, "Non-binding Recommendation",
                  datetime.now().isoformat()))
    conn.commit()
    conn.close()
    
    return judgment_id

# API Endpoints
@app.get("/")
def read_root():
    return {"message": "AI Judge Platform API", "status": "operational"}

@app.post("/api/cases", response_model=CaseResponse)
def create_case(case: CaseCreate):
    """Create a new case"""
    try:
        conn = get_db_connection()
        case_id = str(uuid.uuid4())
        case_number = generate_case_number(case.category)
        now = datetime.now().isoformat()
        
        conn.execute('''INSERT INTO cases 
                        (id, case_number, category, claimant_name, claimant_email,
                         respondent_name, respondent_email, description, dispute_amount,
                         status, created_at, updated_at)
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)''',
                     (case_id, case_number, case.category, case.claimant_name,
                      case.claimant_email, case.respondent_name, case.respondent_email,
                      case.description, case.dispute_amount, "Pending", now, now))
        conn.commit()
        conn.close()
        
        return CaseResponse(
            id=case_id,
            case_number=case_number,
            category=case.category,
            claimant_name=case.claimant_name,
            claimant_email=case.claimant_email,
            respondent_name=case.respondent_name,
            respondent_email=case.respondent_email,
            description=case.description,
            dispute_amount=case.dispute_amount,
            status="Pending",
            created_at=now,
            updated_at=now
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/cases/{case_id}/evidence")
async def upload_evidence(case_id: str, file: UploadFile = File(...)):
    """Upload evidence for a case"""
    try:
        # Verify case exists
        conn = get_db_connection()
        case = conn.execute('SELECT id FROM cases WHERE id = ?', (case_id,)).fetchone()
        if not case:
            raise HTTPException(status_code=404, detail="Case not found")
        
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
def get_cases(status: Optional[str] = None):
    """Get all cases with optional status filter"""
    try:
        conn = get_db_connection()
        if status:
            cases = conn.execute('SELECT * FROM cases WHERE status = ? ORDER BY created_at DESC', 
                               (status,)).fetchall()
        else:
            cases = conn.execute('SELECT * FROM cases ORDER BY created_at DESC').fetchall()
        conn.close()
        
        return [dict(case) for case in cases]
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/cases/{case_id}")
def get_case(case_id: str):
    """Get case details"""
    try:
        conn = get_db_connection()
        case = conn.execute('SELECT * FROM cases WHERE id = ?', (case_id,)).fetchone()
        
        if not case:
            raise HTTPException(status_code=404, detail="Case not found")
        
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
def analyze_case_endpoint(case_id: str):
    """Trigger AI analysis for a case"""
    try:
        conn = get_db_connection()
        case = conn.execute('SELECT * FROM cases WHERE id = ?', (case_id,)).fetchone()
        
        if not case:
            raise HTTPException(status_code=404, detail="Case not found")
        
        # Get evidence count
        evidence_count = conn.execute('SELECT COUNT(*) as count FROM evidence WHERE case_id = ?', 
                                     (case_id,)).fetchone()['count']
        
        # Update status
        conn.execute('UPDATE cases SET status = ?, updated_at = ? WHERE id = ?',
                    ("Under Analysis", datetime.now().isoformat(), case_id))
        conn.commit()
        conn.close()
        
        # Perform analysis
        analysis_id = analyze_case(case_id, case['description'], evidence_count)
        
        return {"status": "analysis_complete", "analysis_id": analysis_id}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/cases/{case_id}/judge")
def generate_judgment_endpoint(case_id: str):
    """Generate AI judgment for a case"""
    try:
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
        
        # Update status
        conn.execute('UPDATE cases SET status = ?, updated_at = ? WHERE id = ?',
                    ("Judgment Issued", datetime.now().isoformat(), case_id))
        conn.commit()
        conn.close()
        
        # Generate judgment
        judgment_id = generate_judgment(case_id, case['category'], 
                                       case['description'], case['dispute_amount'])
        
        return {"status": "judgment_issued", "judgment_id": judgment_id}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/statistics")
def get_statistics():
    """Get platform statistics"""
    try:
        conn = get_db_connection()
        
        total_cases = conn.execute('SELECT COUNT(*) as count FROM cases').fetchone()['count']
        pending_cases = conn.execute('SELECT COUNT(*) as count FROM cases WHERE status = "Pending"').fetchone()['count']
        under_analysis = conn.execute('SELECT COUNT(*) as count FROM cases WHERE status = "Under Analysis"').fetchone()['count']
        resolved_cases = conn.execute('SELECT COUNT(*) as count FROM cases WHERE status = "Judgment Issued"').fetchone()['count']
        
        # Category breakdown
        categories = conn.execute('''SELECT category, COUNT(*) as count 
                                    FROM cases GROUP BY category''').fetchall()
        
        conn.close()
        
        return {
            "total_cases": total_cases,
            "pending": pending_cases,
            "under_analysis": under_analysis,
            "resolved": resolved_cases,
            "categories": [dict(c) for c in categories]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
