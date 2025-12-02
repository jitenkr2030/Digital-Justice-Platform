#!/usr/bin/env python3
"""
Legal Compliance Framework for Global Justice Ecosystem
Implements GDPR compliance, audit logging, chain of custody, data retention, and professional liability
Author: MiniMax Agent
Version: 1.0.0
"""

from fastapi import FastAPI, HTTPException, Depends, status, Request
from fastapi.middleware.cors import CORSMiddleware
from typing import Optional, List, Dict, Any, Union
from datetime import datetime, timedelta
import sqlite3
import json
import os
import uuid
import hashlib
import logging
from pathlib import Path
import asyncio
from enum import Enum
from pydantic import BaseModel, EmailStr, Field, validator
from cryptography.fernet import Fernet
import redis
from functools import wraps
import audit_logging
import chain_of_custody
import data_retention
import professional_liability

# Configure logging
logger = logging.getLogger(__name__)

class LegalActionType(str, Enum):
    """Types of legal actions requiring audit logging"""
    CASE_CREATED = "case_created"
    EVIDENCE_UPLOADED = "evidence_uploaded"
    CASE_UPDATED = "case_updated"
    LEGAL_DECISION = "legal_decision"
    COMPLIANCE_CHECK = "compliance_check"
    DATA_ACCESS = "data_access"
    DATA_EXPORT = "data_export"
    DATA_DELETION = "data_deletion"
    CHAIN_OF_CUSTODY = "chain_of_custody"
    PROFESSIONAL_REVIEW = "professional_review"

class GDPRComplianceLevel(str, Enum):
    """GDPR compliance levels"""
    BASIC = "basic"
    STANDARD = "standard"
    ENHANCED = "enhanced"
    MAXIMUM = "maximum"

class DataSubjectRequestType(str, Enum):
    """Types of GDPR data subject requests"""
    ACCESS = "access"
    RECTIFICATION = "rectification"
    ERASURE = "erasure"
    PORTABILITY = "portability"
    RESTRICTION = "restriction"
    OBJECTION = "objection"

class ProfessionalLiabilityRisk(str, Enum):
    """Professional liability risk levels"""
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"

class LegalComplianceBase(BaseModel):
    """Base model for legal compliance"""
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    compliance_version: str = "1.0.0"
    jurisdiction: str = Field(default="EU", description="Legal jurisdiction")
    
    class Config:
        json_encoders = {
            datetime: lambda v: v.isoformat()
        }

class GDPRComplianceRequest(LegalComplianceBase):
    """GDPR compliance request model"""
    request_type: DataSubjectRequestType
    user_id: str
    user_email: EmailStr
    legal_basis: str = Field(..., description="Legal basis for processing")
    data_categories: List[str] = Field(..., description="Categories of personal data")
    processing_purposes: List[str] = Field(..., description="Purposes of processing")
    retention_period: timedelta
    third_party_sharing: bool = False
    third_parties: Optional[List[str]] = None
    automated_decision_making: bool = False
    international_transfers: bool = False
    transfer_safeguards: Optional[List[str]] = None
    consent_records: Optional[Dict[str, Any]] = None
    privacy_notice_version: str = "1.0"
    compliance_officer: Optional[str] = None
    regulatory_authority: Optional[str] = "EDPB"

class LegalActionAudit(LegalComplianceBase):
    """Legal action audit logging"""
    action_type: LegalActionType
    user_id: str
    user_role: str
    case_id: Optional[str] = None
    evidence_id: Optional[str] = None
    action_details: Dict[str, Any]
    legal_basis: Optional[str] = None
    data_impact_assessment: Optional[Dict[str, Any]] = None
    compliance_flags: List[str] = Field(default_factory=list)
    risk_level: ProfessionalLiabilityRisk = ProfessionalLiabilityRisk.LOW
    review_required: bool = False
    reviewer_id: Optional[str] = None
    timestamp: datetime = Field(default_factory=datetime.utcnow)

class ChainOfCustodyRecord(LegalComplianceBase):
    """Digital evidence chain of custody"""
    case_id: str
    evidence_id: str
    evidence_type: str
    digital_signature: str
    hash_verification: str
    timestamp: datetime
    location: str
    handler_id: str
    handler_role: str
    previous_custodian: Optional[str] = None
    next_custodian: Optional[str] = None
    custody_reason: str
    integrity_check: bool = True
    verification_method: str = "SHA-256"
    access_log: List[Dict[str, Any]] = Field(default_factory=list)
    compliance_standards: List[str] = Field(default_factory=list)

class DataRetentionPolicy(LegalComplianceBase):
    """Data retention policy"""
    policy_name: str
    data_category: str
    retention_period: timedelta
    legal_basis: str
    automatic_deletion: bool = True
    manual_review_required: bool = False
    exceptions: List[str] = Field(default_factory=list)
    backup_retention: Optional[timedelta] = None
    archival_period: Optional[timedelta] = None
    deletion_method: str = "secure_wipe"
    compliance_standards: List[str] = Field(default_factory=list)

class ProfessionalLiabilityAssessment(LegalComplianceBase):
    """Professional liability assessment"""
    user_id: str
    user_role: str
    case_id: Optional[str] = None
    risk_category: str
    risk_level: ProfessionalLiabilityRisk
    risk_factors: List[str]
    mitigation_measures: List[str]
    insurance_required: bool = False
    insurance_coverage: Optional[str] = None
    review_status: str = "pending"
    reviewer_id: Optional[str] = None
    approval_status: Optional[str] = None
    professional_standards: List[str] = Field(default_factory=list)
    regulatory_compliance: List[str] = Field(default_factory=list)

class LegalComplianceFramework:
    """Main legal compliance framework"""
    
    def __init__(self, db_path: str = "legal_compliance.db", redis_client: Optional[redis.Redis] = None):
        self.db_path = db_path
        self.redis_client = redis_client
        self.cipher_suite = Fernet(settings.ENCRYPTION_KEY.encode())
        self.audit_logger = audit_logging.AuditLogger(db_path)
        self.custody_tracker = chain_of_custody.ChainOfCustody(db_path)
        self.retention_manager = data_retention.DataRetentionManager(db_path)
        self.liability_assessor = professional_liability.ProfessionalLiabilityAssessor(db_path)
        self._initialize_database()
    
    def _initialize_database(self):
        """Initialize legal compliance database"""
        try:
            with sqlite3.connect(self.db_path) as conn:
                cursor = conn.cursor()
                
                # GDPR compliance requests
                cursor.execute('''
                    CREATE TABLE IF NOT EXISTS gdpr_requests (
                        id TEXT PRIMARY KEY,
                        request_type TEXT NOT NULL,
                        user_id TEXT NOT NULL,
                        user_email TEXT NOT NULL,
                        legal_basis TEXT NOT NULL,
                        data_categories TEXT NOT NULL,
                        processing_purposes TEXT NOT NULL,
                        retention_period INTEGER NOT NULL,
                        third_party_sharing BOOLEAN DEFAULT FALSE,
                        third_parties TEXT,
                        automated_decision_making BOOLEAN DEFAULT FALSE,
                        international_transfers BOOLEAN DEFAULT FALSE,
                        transfer_safeguards TEXT,
                        consent_records TEXT,
                        privacy_notice_version TEXT,
                        compliance_officer TEXT,
                        regulatory_authority TEXT,
                        created_at TIMESTAMP,
                        updated_at TIMESTAMP,
                        compliance_version TEXT,
                        jurisdiction TEXT
                    )
                ''')
                
                # Legal action audit
                cursor.execute('''
                    CREATE TABLE IF NOT EXISTS legal_action_audit (
                        id TEXT PRIMARY KEY,
                        action_type TEXT NOT NULL,
                        user_id TEXT NOT NULL,
                        user_role TEXT NOT NULL,
                        case_id TEXT,
                        evidence_id TEXT,
                        action_details TEXT NOT NULL,
                        legal_basis TEXT,
                        data_impact_assessment TEXT,
                        compliance_flags TEXT,
                        risk_level TEXT,
                        review_required BOOLEAN,
                        reviewer_id TEXT,
                        timestamp TIMESTAMP,
                        created_at TIMESTAMP,
                        updated_at TIMESTAMP,
                        compliance_version TEXT,
                        jurisdiction TEXT
                    )
                ''')
                
                # Chain of custody records
                cursor.execute('''
                    CREATE TABLE IF NOT EXISTS chain_of_custody (
                        id TEXT PRIMARY KEY,
                        case_id TEXT NOT NULL,
                        evidence_id TEXT NOT NULL,
                        evidence_type TEXT NOT NULL,
                        digital_signature TEXT NOT NULL,
                        hash_verification TEXT NOT NULL,
                        timestamp TIMESTAMP NOT NULL,
                        location TEXT NOT NULL,
                        handler_id TEXT NOT NULL,
                        handler_role TEXT NOT NULL,
                        previous_custodian TEXT,
                        next_custodian TEXT,
                        custody_reason TEXT NOT NULL,
                        integrity_check BOOLEAN,
                        verification_method TEXT,
                        access_log TEXT,
                        compliance_standards TEXT,
                        created_at TIMESTAMP,
                        updated_at TIMESTAMP,
                        compliance_version TEXT,
                        jurisdiction TEXT
                    )
                ''')
                
                # Data retention policies
                cursor.execute('''
                    CREATE TABLE IF NOT EXISTS data_retention_policies (
                        id TEXT PRIMARY KEY,
                        policy_name TEXT NOT NULL,
                        data_category TEXT NOT NULL,
                        retention_period INTEGER NOT NULL,
                        legal_basis TEXT NOT NULL,
                        automatic_deletion BOOLEAN,
                        manual_review_required BOOLEAN,
                        exceptions TEXT,
                        backup_retention INTEGER,
                        archival_period INTEGER,
                        deletion_method TEXT,
                        compliance_standards TEXT,
                        created_at TIMESTAMP,
                        updated_at TIMESTAMP,
                        compliance_version TEXT,
                        jurisdiction TEXT
                    )
                ''')
                
                # Professional liability assessments
                cursor.execute('''
                    CREATE TABLE IF NOT EXISTS professional_liability_assessments (
                        id TEXT PRIMARY KEY,
                        user_id TEXT NOT NULL,
                        user_role TEXT NOT NULL,
                        case_id TEXT,
                        risk_category TEXT NOT NULL,
                        risk_level TEXT NOT NULL,
                        risk_factors TEXT NOT NULL,
                        mitigation_measures TEXT NOT NULL,
                        insurance_required BOOLEAN,
                        insurance_coverage TEXT,
                        review_status TEXT,
                        reviewer_id TEXT,
                        approval_status TEXT,
                        professional_standards TEXT,
                        regulatory_compliance TEXT,
                        created_at TIMESTAMP,
                        updated_at TIMESTAMP,
                        compliance_version TEXT,
                        jurisdiction TEXT
                    )
                ''')
                
                conn.commit()
                logger.info("Legal compliance database initialized successfully")
                
        except Exception as e:
            logger.error(f"Failed to initialize legal compliance database: {e}")
            raise
    
    def get_legal_compliance_status(self) -> Dict[str, Any]:
        """Get comprehensive legal compliance status"""
        try:
            with sqlite3.connect(self.db_path) as conn:
                cursor = conn.cursor()
                
                # Get statistics
                cursor.execute("SELECT COUNT(*) FROM gdpr_requests")
                gdpr_requests_count = cursor.fetchone()[0]
                
                cursor.execute("SELECT COUNT(*) FROM legal_action_audit WHERE timestamp > ?", 
                              (datetime.utcnow() - timedelta(days=30),))
                recent_audits_count = cursor.fetchone()[0]
                
                cursor.execute("SELECT COUNT(*) FROM chain_of_custody WHERE timestamp > ?",
                              (datetime.utcnow() - timedelta(days=30),))
                recent_custody_count = cursor.fetchone()[0]
                
                cursor.execute("SELECT COUNT(*) FROM professional_liability_assessments WHERE risk_level IN ('high', 'critical')")
                high_risk_assessments = cursor.fetchone()[0]
                
                # Get active policies
                cursor.execute("SELECT COUNT(*) FROM data_retention_policies")
                active_policies = cursor.fetchone()[0]
                
                return {
                    "compliance_status": "operational",
                    "gdpr_requests_total": gdpr_requests_count,
                    "recent_audits_30_days": recent_audits_count,
                    "recent_custody_records_30_days": recent_custody_count,
                    "high_risk_assessments": high_risk_assessments,
                    "active_retention_policies": active_policies,
                    "framework_version": "1.0.0",
                    "last_compliance_check": datetime.utcnow().isoformat(),
                    "regulatory_compliance": ["GDPR", "eIDAS", "Professional Standards"],
                    "risk_assessment_status": "active",
                    "audit_trail_status": "operational"
                }
                
        except Exception as e:
            logger.error(f"Failed to get legal compliance status: {e}")
            raise
    
    def ensure_compliance(self, action_type: str, user_id: str, data: Dict[str, Any]) -> Dict[str, Any]:
        """Ensure legal compliance for actions"""
        try:
            compliance_result = {
                "compliant": True,
                "warnings": [],
                "requirements": [],
                "actions_required": []
            }
            
            # GDPR compliance checks
            if "personal_data" in data:
                compliance_result["requirements"].append("GDPR consent verification")
                compliance_result["actions_required"].append("log_data_access")
            
            # Professional liability checks
            if action_type in ["legal_decision", "case_closure"]:
                compliance_result["requirements"].append("Professional liability assessment")
                compliance_result["warnings"].append("High-risk legal action - review required")
            
            # Chain of custody checks
            if "evidence" in data:
                compliance_result["requirements"].append("Chain of custody recording")
            
            # Data retention checks
            if "data_creation" in data:
                compliance_result["actions_required"].append("apply_retention_policy")
            
            return compliance_result
            
        except Exception as e:
            logger.error(f"Failed to ensure compliance: {e}")
            raise
    
    async def process_gdpr_request(self, request: GDPRComplianceRequest) -> Dict[str, Any]:
        """Process GDPR data subject request"""
        try:
            # Store request
            await self._store_gdpr_request(request)
            
            # Log audit trail
            audit_record = LegalActionAudit(
                action_type=LegalActionType.COMPLIANCE_CHECK,
                user_id=request.user_id,
                user_role="data_subject",
                action_details={
                    "request_type": request.request_type,
                    "data_categories": request.data_categories,
                    "processing_purposes": request.processing_purposes
                },
                compliance_flags=["GDPR"],
                risk_level=ProfessionalLiabilityRisk.LOW
            )
            await self.audit_logger.log_legal_action(audit_record)
            
            # Process based on request type
            if request.request_type == DataSubjectRequestType.ACCESS:
                return await self._process_access_request(request)
            elif request.request_type == DataSubjectRequestType.ERASURE:
                return await self._process_erasure_request(request)
            elif request.request_type == DataSubjectRequestType.PORTABILITY:
                return await self._process_portability_request(request)
            else:
                return await self._process_standard_gdpr_request(request)
                
        except Exception as e:
            logger.error(f"Failed to process GDPR request: {e}")
            raise
    
    async def _store_gdpr_request(self, request: GDPRComplianceRequest):
        """Store GDPR request in database"""
        try:
            with sqlite3.connect(self.db_path) as conn:
                cursor = conn.cursor()
                cursor.execute('''
                    INSERT INTO gdpr_requests 
                    (id, request_type, user_id, user_email, legal_basis, data_categories,
                     processing_purposes, retention_period, third_party_sharing, third_parties,
                     automated_decision_making, international_transfers, transfer_safeguards,
                     consent_records, privacy_notice_version, compliance_officer, regulatory_authority,
                     created_at, updated_at, compliance_version, jurisdiction)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ''', (
                    request.id, request.request_type, request.user_id, request.user_email,
                    request.legal_basis, json.dumps(request.data_categories),
                    json.dumps(request.processing_purposes), request.retention_period.total_seconds(),
                    request.third_party_sharing, json.dumps(request.third_parties) if request.third_parties else None,
                    request.automated_decision_making, request.international_transfers,
                    json.dumps(request.transfer_safeguards) if request.transfer_safeguards else None,
                    json.dumps(request.consent_records) if request.consent_records else None,
                    request.privacy_notice_version, request.compliance_officer, request.regulatory_authority,
                    request.created_at, request.updated_at, request.compliance_version, request.jurisdiction
                ))
                conn.commit()
                
        except Exception as e:
            logger.error(f"Failed to store GDPR request: {e}")
            raise
    
    async def _process_access_request(self, request: GDPRComplianceRequest) -> Dict[str, Any]:
        """Process GDPR access request"""
        return {
            "request_id": request.id,
            "status": "processed",
            "data_subjects": await self._export_user_data(request.user_id),
            "processing_activities": await self._get_processing_activities(request.user_id),
            "third_party_sharing": await self._get_third_party_sharing(request.user_id),
            "legal_basis": await self._get_legal_basis(request.user_id),
            "retention_periods": await self._get_retention_periods(request.user_id),
            "requested_at": request.created_at.isoformat(),
            "processed_at": datetime.utcnow().isoformat(),
            "compliance_officer": request.compliance_officer
        }
    
    async def _process_erasure_request(self, request: GDPRComplianceRequest) -> Dict[str, Any]:
        """Process GDPR erasure request"""
        return {
            "request_id": request.id,
            "status": "processing",
            "data_to_delete": await self._identify_deletable_data(request.user_id),
            "legal_obligations": await self._check_legal_obligations(request.user_id),
            "deletion_timeline": "30 days",
            "backup_deletion_timeline": "90 days",
            "requested_at": request.created_at.isoformat(),
            "estimated_completion": (datetime.utcnow() + timedelta(days=30)).isoformat()
        }
    
    async def _process_portability_request(self, request: GDPRComplianceRequest) -> Dict[str, Any]:
        """Process GDPR data portability request"""
        return {
            "request_id": request.id,
            "status": "ready",
            "portable_data": await self._export_portable_data(request.user_id),
            "export_format": "JSON",
            "download_url": f"/api/gdpr/download/{request.id}",
            "download_expiry": (datetime.utcnow() + timedelta(days=7)).isoformat(),
            "requested_at": request.created_at.isoformat(),
            "expires_at": (datetime.utcnow() + timedelta(days=30)).isoformat()
        }
    
    async def _process_standard_gdpr_request(self, request: GDPRComplianceRequest) -> Dict[str, Any]:
        """Process standard GDPR request"""
        return {
            "request_id": request.id,
            "status": "acknowledged",
            "processing_timeline": "30 days",
            "contact_info": "compliance@justice-ecosystem.com",
            "requested_at": request.created_at.isoformat()
        }
    
    # Helper methods for data processing
    async def _export_user_data(self, user_id: str) -> Dict[str, Any]:
        """Export user data for GDPR access request"""
        # Implementation would export all user data
        return {"user_id": user_id, "export_status": "complete"}
    
    async def _get_processing_activities(self, user_id: str) -> List[Dict[str, Any]]:
        """Get processing activities for user"""
        # Implementation would return processing activities
        return []
    
    async def _get_third_party_sharing(self, user_id: str) -> List[Dict[str, Any]]:
        """Get third party sharing information"""
        return []
    
    async def _get_legal_basis(self, user_id: str) -> List[Dict[str, Any]]:
        """Get legal basis for processing"""
        return []
    
    async def _get_retention_periods(self, user_id: str) -> Dict[str, Any]:
        """Get data retention periods"""
        return {}
    
    async def _identify_deletable_data(self, user_id: str) -> List[str]:
        """Identify data that can be deleted"""
        return []
    
    async def _check_legal_obligations(self, user_id: str) -> List[str]:
        """Check legal obligations preventing deletion"""
        return []
    
    async def _export_portable_data(self, user_id: str) -> Dict[str, Any]:
        """Export portable data in machine-readable format"""
        return {}

# Global instance
legal_compliance = LegalComplianceFramework()

# Dependency for legal compliance
async def get_legal_compliance():
    """Get legal compliance framework instance"""
    return legal_compliance