#!/usr/bin/env python3
"""
Professional Liability Integration
Manages professional liability assessments, insurance requirements, and compliance
Author: MiniMax Agent
Version: 1.0.0
"""

from datetime import datetime, timedelta
import sqlite3
import json
import logging
import uuid
import hashlib
from typing import Dict, List, Any, Optional
from enum import Enum
from pydantic import BaseModel, Field, validator
import asyncio

logger = logging.getLogger(__name__)

class LiabilityRiskLevel(str, Enum):
    """Professional liability risk levels"""
    MINIMAL = "minimal"
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"

class ProfessionalRole(str, Enum):
    """Professional roles in legal system"""
    JUDGE = "judge"
    LAWYER = "lawyer"
    PROSECUTOR = "prosecutor"
    PUBLIC_DEFENDER = "public_defender"
    EXPERT_WITNESS = "expert_witness"
    FORENSIC_ANALYST = "forensic_analyst"
    PARALEGAL = "paralegal"
    CLERK = "clerk"
    ADMINISTRATOR = "administrator"

class InsuranceType(str, Enum):
    """Types of professional insurance"""
    PROFESSIONAL_LIABILITY = "professional_liability"
    MALPRACTICE = "malpractice"
    ERRORS_OMISSIONS = "errors_omissions"
    CYBER_LIABILITY = "cyber_liability"
    GENERAL_LIABILITY = "general_liability"

class AssessmentStatus(str, Enum):
    """Assessment status"""
    PENDING = "pending"
    IN_REVIEW = "in_review"
    APPROVED = "approved"
    REJECTED = "rejected"
    EXPIRED = "expired"
    UNDER_APPEAL = "under_appeal"

class RiskFactor(BaseModel):
    """Individual risk factor"""
    factor_name: str
    factor_description: str
    risk_level: LiabilityRiskLevel
    weight: float = Field(ge=0.0, le=1.0)
    evidence_required: List[str] = Field(default_factory=list)
    mitigation_strategies: List[str] = Field(default_factory=list)

class LiabilityAssessment(BaseModel):
    """Professional liability assessment model"""
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    professional_id: str
    professional_role: ProfessionalRole
    case_id: Optional[str] = None
    assessment_type: str
    risk_factors: List[RiskFactor] = Field(default_factory=list)
    overall_risk_score: float = Field(ge=0.0, le=1.0)
    risk_level: LiabilityRiskLevel
    insurance_required: bool = False
    insurance_details: Dict[str, Any] = Field(default_factory=dict)
    minimum_coverage: Optional[float] = None
    assessed_by: str
    assessment_date: datetime = Field(default_factory=datetime.utcnow)
    valid_until: Optional[datetime] = None
    status: AssessmentStatus = AssessmentStatus.PENDING
    review_notes: List[str] = Field(default_factory=list)
    appeal_details: Optional[Dict[str, Any]] = None
    compliance_standards: List[str] = Field(default_factory=list)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    
    @validator('overall_risk_score')
    def validate_risk_score(cls, v):
        """Validate risk score calculation"""
        if not 0.0 <= v <= 1.0:
            raise ValueError('Risk score must be between 0.0 and 1.0')
        return v

class InsuranceRequirement(BaseModel):
    """Insurance requirement model"""
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    professional_role: ProfessionalRole
    insurance_type: InsuranceType
    minimum_coverage_amount: float
    coverage_details: Dict[str, Any]
    jurisdiction: str
    regulatory_requirements: List[str] = Field(default_factory=list)
    verification_required: bool = True
    renewal_period: timedelta = Field(default_factory=lambda: timedelta(days=365))
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

class ProfessionalCompliance(BaseModel):
    """Professional compliance record"""
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    professional_id: str
    compliance_type: str
    compliance_status: str
    evidence_documents: List[str] = Field(default_factory=list)
    issue_date: datetime = Field(default_factory=datetime.utcnow)
    expiry_date: Optional[datetime] = None
    issuing_authority: str
    certificate_number: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

class ProfessionalLiabilityAssessor:
    """Professional liability assessment and management system"""
    
    def __init__(self, db_path: str = "professional_liability.db"):
        self.db_path = db_path
        self.insurance_requirements: Dict[str, InsuranceRequirement] = {}
        self.risk_frameworks: Dict[str, Dict[str, Any]] = {}
        self._initialize_database()
        self._load_insurance_requirements()
        self._initialize_risk_frameworks()
    
    def _initialize_database(self):
        """Initialize professional liability database"""
        try:
            with sqlite3.connect(self.db_path) as conn:
                cursor = conn.cursor()
                
                cursor.execute('''
                    CREATE TABLE IF NOT EXISTS liability_assessments (
                        id TEXT PRIMARY KEY,
                        professional_id TEXT NOT NULL,
                        professional_role TEXT NOT NULL,
                        case_id TEXT,
                        assessment_type TEXT NOT NULL,
                        risk_factors TEXT NOT NULL,
                        overall_risk_score REAL NOT NULL,
                        risk_level TEXT NOT NULL,
                        insurance_required BOOLEAN DEFAULT FALSE,
                        insurance_details TEXT,
                        minimum_coverage REAL,
                        assessed_by TEXT NOT NULL,
                        assessment_date TIMESTAMP,
                        valid_until TIMESTAMP,
                        status TEXT DEFAULT 'pending',
                        review_notes TEXT,
                        appeal_details TEXT,
                        compliance_standards TEXT,
                        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                    )
                ''')
                
                cursor.execute('''
                    CREATE TABLE IF NOT EXISTS insurance_requirements (
                        id TEXT PRIMARY KEY,
                        professional_role TEXT NOT NULL,
                        insurance_type TEXT NOT NULL,
                        minimum_coverage_amount REAL NOT NULL,
                        coverage_details TEXT NOT NULL,
                        jurisdiction TEXT NOT NULL,
                        regulatory_requirements TEXT,
                        verification_required BOOLEAN DEFAULT TRUE,
                        renewal_period INTEGER,
                        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                    )
                ''')
                
                cursor.execute('''
                    CREATE TABLE IF NOT EXISTS insurance_verifications (
                        id TEXT PRIMARY KEY,
                        professional_id TEXT NOT NULL,
                        insurance_type TEXT NOT NULL,
                        policy_number TEXT NOT NULL,
                        provider_name TEXT NOT NULL,
                        coverage_amount REAL NOT NULL,
                        valid_from TIMESTAMP NOT NULL,
                        valid_until TIMESTAMP NOT NULL,
                        verification_status TEXT DEFAULT 'pending',
                        verified_by TEXT,
                        verification_date TIMESTAMP,
                        verification_notes TEXT,
                        document_references TEXT,
                        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                    )
                ''')
                
                cursor.execute('''
                    CREATE TABLE IF NOT EXISTS professional_compliance (
                        id TEXT PRIMARY KEY,
                        professional_id TEXT NOT NULL,
                        compliance_type TEXT NOT NULL,
                        compliance_status TEXT NOT NULL,
                        evidence_documents TEXT,
                        issue_date TIMESTAMP,
                        expiry_date TIMESTAMP,
                        issuing_authority TEXT NOT NULL,
                        certificate_number TEXT,
                        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                    )
                ''')
                
                cursor.execute('''
                    CREATE TABLE IF NOT EXISTS liability_claims (
                        id TEXT PRIMARY KEY,
                        assessment_id TEXT NOT NULL,
                        claim_type TEXT NOT NULL,
                        claim_amount REAL,
                        claim_date TIMESTAMP NOT NULL,
                        status TEXT DEFAULT 'open',
                        description TEXT NOT NULL,
                        resolution_date TIMESTAMP,
                        resolution_details TEXT,
                        lessons_learned TEXT,
                        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                        FOREIGN KEY (assessment_id) REFERENCES liability_assessments (id)
                    )
                ''')
                
                cursor.execute('''
                    CREATE TABLE IF NOT EXISTS professional_declarations (
                        id TEXT PRIMARY KEY,
                        professional_id TEXT NOT NULL,
                        declaration_type TEXT NOT NULL,
                        declaration_date TIMESTAMP NOT NULL,
                        declared_items TEXT NOT NULL,
                        authenticity_hash TEXT NOT NULL,
                        witness_id TEXT,
                        witness_signature TEXT,
                        notary_id TEXT,
                        notary_signature TEXT,
                        status TEXT DEFAULT 'active',
                        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                    )
                ''')
                
                # Create indexes
                cursor.execute('CREATE INDEX IF NOT EXISTS idx_assessments_professional ON liability_assessments(professional_id)')
                cursor.execute('CREATE INDEX IF NOT EXISTS idx_assessments_case ON liability_assessments(case_id)')
                cursor.execute('CREATE INDEX IF NOT EXISTS idx_assessments_status ON liability_assessments(status)')
                cursor.execute('CREATE INDEX IF NOT EXISTS idx_insurance_professional ON insurance_verifications(professional_id)')
                cursor.execute('CREATE INDEX IF NOT EXISTS idx_compliance_professional ON professional_compliance(professional_id)')
                cursor.execute('CREATE INDEX IF NOT EXISTS idx_claims_assessment ON liability_claims(assessment_id)')
                
                conn.commit()
                logger.info("Professional liability database initialized successfully")
                
        except Exception as e:
            logger.error(f"Failed to initialize professional liability database: {e}")
            raise
    
    def _load_insurance_requirements(self):
        """Load default insurance requirements"""
        try:
            default_requirements = [
                InsuranceRequirement(
                    professional_role=ProfessionalRole.JUDGE,
                    insurance_type=InsuranceType.PROFESSIONAL_LIABILITY,
                    minimum_coverage_amount=5000000.0,
                    coverage_details={
                        "coverage_type": "judicial immunity plus professional liability",
                        "deductible": 10000.0,
                        "aggregate_limit": 10000000.0
                    },
                    jurisdiction="EU",
                    verification_required=True
                ),
                InsuranceRequirement(
                    professional_role=ProfessionalRole.LAWYER,
                    insurance_type=InsuranceType.PROFESSIONAL_LIABILITY,
                    minimum_coverage_amount=1000000.0,
                    coverage_details={
                        "coverage_type": "errors and omissions",
                        "deductible": 2500.0,
                        "aggregate_limit": 3000000.0
                    },
                    jurisdiction="EU",
                    verification_required=True
                ),
                InsuranceRequirement(
                    professional_role=ProfessionalRole.EXPERT_WITNESS,
                    insurance_type=InsuranceType.PROFESSIONAL_LIABILITY,
                    minimum_coverage_amount=500000.0,
                    coverage_details={
                        "coverage_type": "expert witness liability",
                        "deductible": 1000.0,
                        "aggregate_limit": 1000000.0
                    },
                    jurisdiction="EU",
                    verification_required=True
                ),
                InsuranceRequirement(
                    professional_role=ProfessionalRole.FORENSIC_ANALYST,
                    insurance_type=InsuranceType.PROFESSIONAL_LIABILITY,
                    minimum_coverage_amount=750000.0,
                    coverage_details={
                        "coverage_type": "forensic analysis liability",
                        "deductible": 1500.0,
                        "aggregate_limit": 1500000.0
                    },
                    jurisdiction="EU",
                    verification_required=True
                )
            ]
            
            for requirement in default_requirements:
                self.create_insurance_requirement(requirement)
            
            logger.info(f"Loaded {len(default_requirements)} default insurance requirements")
            
        except Exception as e:
            logger.error(f"Failed to load insurance requirements: {e}")
            raise
    
    def _initialize_risk_frameworks(self):
        """Initialize risk assessment frameworks"""
        try:
            # Judge risk framework
            self.risk_frameworks["judge"] = {
                "risk_factors": {
                    "case_complexity": {"weight": 0.3, "max_score": 1.0},
                    "media_attention": {"weight": 0.2, "max_score": 1.0},
                    "controversial_decision": {"weight": 0.25, "max_score": 1.0},
                    "time_pressure": {"weight": 0.15, "max_score": 1.0},
                    "precedent_setting": {"weight": 0.1, "max_score": 1.0}
                },
                "thresholds": {
                    "minimal": 0.1,
                    "low": 0.3,
                    "medium": 0.5,
                    "high": 0.75,
                    "critical": 0.9
                }
            }
            
            # Lawyer risk framework
            self.risk_frameworks["lawyer"] = {
                "risk_factors": {
                    "case_value": {"weight": 0.25, "max_score": 1.0},
                    "client_expectations": {"weight": 0.2, "max_score": 1.0},
                    "time_constraints": {"weight": 0.2, "max_score": 1.0},
                    "conflict_of_interest": {"weight": 0.15, "max_score": 1.0},
                    "novel_legal_issue": {"weight": 0.1, "max_score": 1.0},
                    "opposing_counsel": {"weight": 0.1, "max_score": 1.0}
                },
                "thresholds": {
                    "minimal": 0.15,
                    "low": 0.35,
                    "medium": 0.55,
                    "high": 0.8,
                    "critical": 0.95
                }
            }
            
            logger.info("Risk frameworks initialized successfully")
            
        except Exception as e:
            logger.error(f"Failed to initialize risk frameworks: {e}")
            raise
    
    def create_insurance_requirement(self, requirement: InsuranceRequirement) -> str:
        """Create insurance requirement"""
        try:
            with sqlite3.connect(self.db_path) as conn:
                cursor = conn.cursor()
                cursor.execute('''
                    INSERT INTO insurance_requirements 
                    (id, professional_role, insurance_type, minimum_coverage_amount,
                     coverage_details, jurisdiction, regulatory_requirements,
                     verification_required, renewal_period, created_at, updated_at)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ''', (
                    requirement.id, requirement.professional_role.value,
                    requirement.insurance_type.value, requirement.minimum_coverage_amount,
                    json.dumps(requirement.coverage_details), requirement.jurisdiction,
                    json.dumps(requirement.regulatory_requirements),
                    requirement.verification_required,
                    requirement.renewal_period.total_seconds(),
                    requirement.created_at, requirement.updated_at
                ))
                conn.commit()
            
            self.insurance_requirements[requirement.id] = requirement
            logger.info(f"Created insurance requirement for {requirement.professional_role.value}")
            return requirement.id
            
        except Exception as e:
            logger.error(f"Failed to create insurance requirement: {e}")
            raise
    
    def create_liability_assessment(self, assessment: LiabilityAssessment) -> str:
        """Create liability assessment"""
        try:
            with sqlite3.connect(self.db_path) as conn:
                cursor = conn.cursor()
                cursor.execute('''
                    INSERT INTO liability_assessments 
                    (id, professional_id, professional_role, case_id, assessment_type,
                     risk_factors, overall_risk_score, risk_level, insurance_required,
                     insurance_details, minimum_coverage, assessed_by, assessment_date,
                     valid_until, status, review_notes, appeal_details, compliance_standards,
                     created_at, updated_at)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ''', (
                    assessment.id, assessment.professional_id,
                    assessment.professional_role.value, assessment.case_id,
                    assessment.assessment_type, json.dumps([rf.dict() for rf in assessment.risk_factors]),
                    assessment.overall_risk_score, assessment.risk_level.value,
                    assessment.insurance_required, json.dumps(assessment.insurance_details),
                    assessment.minimum_coverage, assessment.assessed_by,
                    assessment.assessment_date, assessment.valid_until,
                    assessment.status.value, json.dumps(assessment.review_notes),
                    json.dumps(assessment.appeal_details) if assessment.appeal_details else None,
                    json.dumps(assessment.compliance_standards),
                    assessment.created_at, assessment.updated_at
                ))
                conn.commit()
            
            logger.info(f"Created liability assessment: {assessment.id} for {assessment.professional_id}")
            return assessment.id
            
        except Exception as e:
            logger.error(f"Failed to create liability assessment: {e}")
            raise
    
    def calculate_risk_score(self, professional_role: ProfessionalRole, 
                           case_data: Dict[str, Any]) -> Dict[str, Any]:
        """Calculate risk score based on professional role and case data"""
        try:
            framework = self.risk_frameworks.get(professional_role.value)
            if not framework:
                raise ValueError(f"No risk framework for role: {professional_role.value}")
            
            risk_factors = []
            total_weighted_score = 0.0
            
            for factor_name, factor_config in framework["risk_factors"].items():
                # Extract factor value from case data
                factor_value = case_data.get(factor_name, 0.5)  # Default to medium risk
                factor_value = min(max(factor_value, 0.0), factor_config["max_score"])
                
                # Calculate weighted score
                weighted_score = factor_value * factor_config["weight"]
                total_weighted_score += weighted_score
                
                risk_factors.append(RiskFactor(
                    factor_name=factor_name,
                    factor_description=f"Risk factor for {factor_name}",
                    risk_level=self._score_to_risk_level(factor_value, framework["thresholds"]),
                    weight=factor_config["weight"],
                    evidence_required=[f"Documentation for {factor_name}"],
                    mitigation_strategies=[f"Strategy to mitigate {factor_name} risk"]
                ))
            
            # Determine overall risk level
            overall_risk_level = self._score_to_risk_level(total_weighted_score, framework["thresholds"])
            
            # Check insurance requirements
            insurance_required = overall_risk_level in [LiabilityRiskLevel.HIGH, LiabilityRiskLevel.CRITICAL]
            
            return {
                "risk_score": total_weighted_score,
                "risk_level": overall_risk_level,
                "insurance_required": insurance_required,
                "risk_factors": risk_factors,
                "mitigation_recommendations": self._generate_mitigation_recommendations(risk_factors)
            }
            
        except Exception as e:
            logger.error(f"Failed to calculate risk score: {e}")
            raise
    
    def verify_insurance_coverage(self, professional_id: str, 
                                coverage_amount: float) -> Dict[str, Any]:
        """Verify insurance coverage requirements"""
        try:
            with sqlite3.connect(self.db_path) as conn:
                cursor = conn.cursor()
                
                # Get professional role
                cursor.execute('''
                    SELECT DISTINCT professional_role 
                    FROM liability_assessments 
                    WHERE professional_id = ?
                    ORDER BY assessment_date DESC LIMIT 1
                ''', (professional_id,))
                
                role_result = cursor.fetchone()
                if not role_result:
                    return {"valid": False, "error": "No professional role found"}
                
                professional_role = role_result[0]
                
                # Check active insurance
                cursor.execute('''
                    SELECT * FROM insurance_verifications 
                    WHERE professional_id = ? AND verification_status = 'verified'
                    AND valid_until > CURRENT_TIMESTAMP
                    ORDER BY verification_date DESC LIMIT 1
                ''', (professional_id,))
                
                insurance = cursor.fetchone()
                
                if not insurance:
                    return {"valid": False, "error": "No valid insurance verification found"}
                
                columns = [desc[0] for desc in cursor.description]
                insurance_data = dict(zip(columns, insurance))
                
                # Check coverage amount
                if insurance_data['coverage_amount'] >= coverage_amount:
                    return {
                        "valid": True,
                        "coverage_amount": insurance_data['coverage_amount'],
                        "policy_number": insurance_data['policy_number'],
                        "provider": insurance_data['provider_name'],
                        "valid_until": insurance_data['valid_until']
                    }
                else:
                    return {
                        "valid": False,
                        "error": f"Insufficient coverage: {insurance_data['coverage_amount']} < {coverage_amount}",
                        "current_coverage": insurance_data['coverage_amount'],
                        "required_coverage": coverage_amount
                    }
                
        except Exception as e:
            logger.error(f"Failed to verify insurance coverage: {e}")
            return {"valid": False, "error": str(e)}
    
    def generate_compliance_report(self, professional_id: Optional[str] = None,
                                 date_from: Optional[datetime] = None,
                                 date_to: Optional[datetime] = None) -> Dict[str, Any]:
        """Generate professional liability compliance report"""
        try:
            with sqlite3.connect(self.db_path) as conn:
                cursor = conn.cursor()
                
                # Build query
                query = '''
                    SELECT 
                        professional_role,
                        risk_level,
                        status,
                        COUNT(*) as count,
                        AVG(overall_risk_score) as avg_risk_score
                    FROM liability_assessments
                '''
                params = []
                conditions = []
                
                if professional_id:
                    conditions.append("professional_id = ?")
                    params.append(professional_id)
                
                if date_from:
                    conditions.append("assessment_date >= ?")
                    params.append(date_from)
                
                if date_to:
                    conditions.append("assessment_date <= ?")
                    params.append(date_to)
                
                if conditions:
                    query += " WHERE " + " AND ".join(conditions)
                
                query += " GROUP BY professional_role, risk_level, status"
                
                cursor.execute(query, params)
                results = cursor.fetchall()
                
                # Process results
                total_assessments = sum(row[4] for row in results) if results else 0
                high_risk_assessments = sum(row[4] for row in results if row[1] in ['high', 'critical'])
                pending_assessments = sum(row[4] for row in results if row[2] == 'pending')
                
                # Calculate compliance score
                compliance_score = 1.0 - (high_risk_assessments / max(total_assessments, 1))
                
                return {
                    "report_generated_at": datetime.utcnow().isoformat(),
                    "total_assessments": total_assessments,
                    "high_risk_assessments": high_risk_assessments,
                    "pending_assessments": pending_assessments,
                    "compliance_score": compliance_score,
                    "breakdown": {
                        f"{row[0]}_{row[1]}_{row[2]}": {
                            "count": row[4],
                            "avg_risk_score": round(row[5], 3) if row[5] else 0
                        } for row in results
                    },
                    "period": {
                        "from": date_from.isoformat() if date_from else None,
                        "to": date_to.isoformat() if date_to else None
                    }
                }
                
        except Exception as e:
            logger.error(f"Failed to generate compliance report: {e}")
            raise
    
    async def trigger_professional_review(self, assessment_id: str, 
                                        reviewer_id: str, review_reason: str) -> Dict[str, Any]:
        """Trigger professional review for liability assessment"""
        try:
            with sqlite3.connect(self.db_path) as conn:
                cursor = conn.cursor()
                
                # Update assessment status
                cursor.execute('''
                    UPDATE liability_assessments 
                    SET status = 'in_review',
                        updated_at = CURRENT_TIMESTAMP
                    WHERE id = ? AND status = 'pending'
                ''', (assessment_id,))
                
                if cursor.rowcount == 0:
                    return {"success": False, "error": "Assessment not found or not in pending status"}
                
                # Add review note
                review_note = f"Review triggered by {reviewer_id}: {review_reason}"
                cursor.execute('''
                    UPDATE liability_assessments 
                    SET review_notes = COALESCE(review_notes, '[]') || ?
                    WHERE id = ?
                ''', (json.dumps([review_note]), assessment_id))
                
                conn.commit()
                
                # Log audit trail
                await self._log_professional_action(assessment_id, "review_triggered", 
                                                 review_reason, reviewer_id)
                
                logger.info(f"Professional review triggered for assessment {assessment_id}")
                return {"success": True, "assessment_id": assessment_id}
                
        except Exception as e:
            logger.error(f"Failed to trigger professional review: {e}")
            return {"success": False, "error": str(e)}
    
    def _score_to_risk_level(self, score: float, thresholds: Dict[str, float]) -> LiabilityRiskLevel:
        """Convert risk score to risk level"""
        if score >= thresholds.get("critical", 0.9):
            return LiabilityRiskLevel.CRITICAL
        elif score >= thresholds.get("high", 0.75):
            return LiabilityRiskLevel.HIGH
        elif score >= thresholds.get("medium", 0.5):
            return LiabilityRiskLevel.MEDIUM
        elif score >= thresholds.get("low", 0.3):
            return LiabilityRiskLevel.LOW
        else:
            return LiabilityRiskLevel.MINIMAL
    
    def _generate_mitigation_recommendations(self, risk_factors: List[RiskFactor]) -> List[str]:
        """Generate risk mitigation recommendations"""
        recommendations = []
        
        for factor in risk_factors:
            if factor.risk_level in [LiabilityRiskLevel.HIGH, LiabilityRiskLevel.CRITICAL]:
                recommendations.extend([
                    f"Consider additional oversight for {factor.factor_name}",
                    f"Review documentation requirements for {factor.factor_name}",
                    f"Implement additional quality checks for {factor.factor_name}"
                ])
        
        return recommendations[:5]  # Limit to top 5 recommendations
    
    async def _log_professional_action(self, assessment_id: str, action: str, 
                                     details: str, user_id: str):
        """Log professional action for audit trail"""
        try:
            # This would integrate with the audit logging system
            logger.info(f"Professional action: {action} for assessment {assessment_id} by {user_id}")
        except Exception as e:
            logger.error(f"Failed to log professional action: {e}")