#!/usr/bin/env python3
"""
Audit Logging for Legal Actions
Provides comprehensive audit trail for all legal actions and compliance events
Author: MiniMax Agent
Version: 1.0.0
"""

from datetime import datetime, timedelta
import sqlite3
import json
import logging
import uuid
from typing import Dict, List, Any, Optional
from enum import Enum
import hashlib
import os

logger = logging.getLogger(__name__)

class AuditEventType(str, Enum):
    """Types of audit events"""
    USER_LOGIN = "user_login"
    USER_LOGOUT = "user_logout"
    CASE_CREATED = "case_created"
    CASE_UPDATED = "case_updated"
    CASE_ACCESSED = "case_accessed"
    EVIDENCE_UPLOADED = "evidence_uploaded"
    EVIDENCE_ACCESSED = "evidence_accessed"
    EVIDENCE_MODIFIED = "evidence_modified"
    LEGAL_DECISION = "legal_decision"
    COMPLIANCE_CHECK = "compliance_check"
    DATA_EXPORT = "data_export"
    DATA_DELETION = "data_deletion"
    GDPR_REQUEST = "gdpr_request"
    CHAIN_OF_CUSTODY = "chain_of_custody"
    PROFESSIONAL_REVIEW = "professional_review"
    SYSTEM_ACCESS = "system_access"
    ADMIN_ACTION = "admin_action"

class AuditSeverity(str, Enum):
    """Audit event severity levels"""
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"

class AuditLogger:
    """Comprehensive audit logging for legal actions"""
    
    def __init__(self, db_path: str = "audit_log.db"):
        self.db_path = db_path
        self._initialize_database()
    
    def _initialize_database(self):
        """Initialize audit logging database"""
        try:
            with sqlite3.connect(self.db_path) as conn:
                cursor = conn.cursor()
                
                cursor.execute('''
                    CREATE TABLE IF NOT EXISTS audit_events (
                        id TEXT PRIMARY KEY,
                        event_type TEXT NOT NULL,
                        user_id TEXT,
                        user_role TEXT,
                        session_id TEXT,
                        ip_address TEXT,
                        user_agent TEXT,
                        case_id TEXT,
                        evidence_id TEXT,
                        resource_id TEXT,
                        action TEXT NOT NULL,
                        details TEXT,
                        old_values TEXT,
                        new_values TEXT,
                        legal_basis TEXT,
                        compliance_flags TEXT,
                        risk_level TEXT,
                        severity TEXT,
                        timestamp TIMESTAMP NOT NULL,
                        hash_signature TEXT,
                        retention_period INTEGER DEFAULT 2555,
                        deleted_at TIMESTAMP,
                        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                    )
                ''')
                
                cursor.execute('''
                    CREATE TABLE IF NOT EXISTS audit_trails (
                        id TEXT PRIMARY KEY,
                        primary_event_id TEXT NOT NULL,
                        related_event_id TEXT,
                        chain_hash TEXT,
                        sequence_number INTEGER,
                        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                        FOREIGN KEY (primary_event_id) REFERENCES audit_events (id)
                    )
                ''')
                
                cursor.execute('''
                    CREATE TABLE IF NOT EXISTS compliance_reports (
                        id TEXT PRIMARY KEY,
                        report_type TEXT NOT NULL,
                        generated_by TEXT NOT NULL,
                        date_from TIMESTAMP NOT NULL,
                        date_to TIMESTAMP NOT NULL,
                        event_count INTEGER,
                        violations INTEGER,
                        compliance_score REAL,
                        report_data TEXT,
                        status TEXT,
                        generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                        FOREIGN KEY (generated_by) REFERENCES users (id)
                    )
                ''')
                
                # Create indexes for performance
                cursor.execute('CREATE INDEX IF NOT EXISTS idx_audit_events_user_id ON audit_events(user_id)')
                cursor.execute('CREATE INDEX IF NOT EXISTS idx_audit_events_timestamp ON audit_events(timestamp)')
                cursor.execute('CREATE INDEX IF NOT EXISTS idx_audit_events_case_id ON audit_events(case_id)')
                cursor.execute('CREATE INDEX IF NOT EXISTS idx_audit_events_event_type ON audit_events(event_type)')
                cursor.execute('CREATE INDEX IF NOT EXISTS idx_audit_events_severity ON audit_events(severity)')
                
                conn.commit()
                logger.info("Audit logging database initialized successfully")
                
        except Exception as e:
            logger.error(f"Failed to initialize audit logging database: {e}")
            raise
    
    async def log_legal_action(self, action_data) -> str:
        """Log legal action with full audit trail"""
        try:
            event_id = str(uuid.uuid4())
            
            # Calculate hash signature for integrity
            hash_input = f"{action_data.action_type}:{action_data.user_id}:{action_data.timestamp}:{json.dumps(action_data.action_details, sort_keys=True)}"
            hash_signature = hashlib.sha256(hash_input.encode()).hexdigest()
            
            # Determine severity based on action type and risk level
            severity = self._determine_severity(action_data)
            
            with sqlite3.connect(self.db_path) as conn:
                cursor = conn.cursor()
                cursor.execute('''
                    INSERT INTO audit_events 
                    (id, event_type, user_id, user_role, case_id, evidence_id, action,
                     details, legal_basis, compliance_flags, risk_level, severity, timestamp, hash_signature)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ''', (
                    event_id,
                    action_data.action_type,
                    action_data.user_id,
                    action_data.user_role,
                    action_data.case_id,
                    action_data.evidence_id,
                    "legal_action",
                    json.dumps(action_data.action_details),
                    action_data.legal_basis,
                    json.dumps(action_data.compliance_flags),
                    action_data.risk_level,
                    severity,
                    action_data.timestamp,
                    hash_signature
                ))
                conn.commit()
                
                # Update chain of custody if evidence involved
                if action_data.evidence_id:
                    await self._link_custody_event(event_id, action_data.evidence_id, action_data)
                
                logger.info(f"Legal action logged: {action_data.action_type} by {action_data.user_id}")
                return event_id
                
        except Exception as e:
            logger.error(f"Failed to log legal action: {e}")
            raise
    
    async def log_evidence_action(self, evidence_id: str, action: str, user_id: str, 
                                user_role: str, details: Dict[str, Any]) -> str:
        """Log evidence-related actions"""
        try:
            event_id = str(uuid.uuid4())
            event_type = self._map_evidence_action_to_type(action)
            severity = self._determine_evidence_severity(action)
            
            # Calculate hash signature
            hash_input = f"{event_type}:{user_id}:{datetime.utcnow()}:{evidence_id}:{action}"
            hash_signature = hashlib.sha256(hash_input.encode()).hexdigest()
            
            with sqlite3.connect(self.db_path) as conn:
                cursor = conn.cursor()
                cursor.execute('''
                    INSERT INTO audit_events 
                    (id, event_type, user_id, user_role, evidence_id, action, details,
                     severity, timestamp, hash_signature)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ''', (
                    event_id, event_type, user_id, user_role, evidence_id, action,
                    json.dumps(details), severity, datetime.utcnow(), hash_signature
                ))
                conn.commit()
                
                logger.info(f"Evidence action logged: {action} for evidence {evidence_id}")
                return event_id
                
        except Exception as e:
            logger.error(f"Failed to log evidence action: {e}")
            raise
    
    async def log_gdpr_event(self, user_id: str, event_type: str, request_data: Dict[str, Any]) -> str:
        """Log GDPR compliance events"""
        try:
            event_id = str(uuid.uuid4())
            severity = "high" if event_type in ["erasure", "data_breach"] else "medium"
            
            hash_input = f"gdpr:{event_type}:{user_id}:{datetime.utcnow()}:{json.dumps(request_data)}"
            hash_signature = hashlib.sha256(hash_input.encode()).hexdigest()
            
            with sqlite3.connect(self.db_path) as conn:
                cursor = conn.cursor()
                cursor.execute('''
                    INSERT INTO audit_events 
                    (id, event_type, user_id, action, details, severity, timestamp, hash_signature)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                ''', (
                    event_id, "gdpr_event", user_id, event_type,
                    json.dumps(request_data), severity, datetime.utcnow(), hash_signature
                ))
                conn.commit()
                
                logger.info(f"GDPR event logged: {event_type} for user {user_id}")
                return event_id
                
        except Exception as e:
            logger.error(f"Failed to log GDPR event: {e}")
            raise
    
    async def get_audit_trail(self, case_id: Optional[str] = None, user_id: Optional[str] = None,
                            event_type: Optional[str] = None, date_from: Optional[datetime] = None,
                            date_to: Optional[datetime] = None, limit: int = 100) -> List[Dict[str, Any]]:
        """Retrieve audit trail with filters"""
        try:
            with sqlite3.connect(self.db_path) as conn:
                cursor = conn.cursor()
                
                query = '''
                    SELECT * FROM audit_events WHERE deleted_at IS NULL
                '''
                params = []
                
                if case_id:
                    query += ' AND case_id = ?'
                    params.append(case_id)
                
                if user_id:
                    query += ' AND user_id = ?'
                    params.append(user_id)
                
                if event_type:
                    query += ' AND event_type = ?'
                    params.append(event_type)
                
                if date_from:
                    query += ' AND timestamp >= ?'
                    params.append(date_from)
                
                if date_to:
                    query += ' AND timestamp <= ?'
                    params.append(date_to)
                
                query += ' ORDER BY timestamp DESC LIMIT ?'
                params.append(limit)
                
                cursor.execute(query, params)
                rows = cursor.fetchall()
                
                # Convert to dict format
                columns = [description[0] for description in cursor.description]
                audit_trail = []
                
                for row in rows:
                    event = dict(zip(columns, row))
                    event['details'] = json.loads(event['details']) if event['details'] else {}
                    event['compliance_flags'] = json.loads(event['compliance_flags']) if event['compliance_flags'] else []
                    audit_trail.append(event)
                
                return audit_trail
                
        except Exception as e:
            logger.error(f"Failed to retrieve audit trail: {e}")
            raise
    
    async def generate_compliance_report(self, report_type: str, date_from: datetime, 
                                       date_to: datetime, generated_by: str) -> Dict[str, Any]:
        """Generate compliance report"""
        try:
            report_id = str(uuid.uuid4())
            
            # Get audit statistics
            with sqlite3.connect(self.db_path) as conn:
                cursor = conn.cursor()
                
                # Event counts
                cursor.execute('''
                    SELECT event_type, COUNT(*) 
                    FROM audit_events 
                    WHERE timestamp BETWEEN ? AND ?
                    GROUP BY event_type
                ''', (date_from, date_to))
                event_counts = dict(cursor.fetchall())
                
                # Violations (high/critical severity events)
                cursor.execute('''
                    SELECT COUNT(*) 
                    FROM audit_events 
                    WHERE timestamp BETWEEN ? AND ? 
                    AND severity IN ('high', 'critical')
                ''', (date_from, date_to))
                violations = cursor.fetchone()[0]
                
                # Total events
                cursor.execute('''
                    SELECT COUNT(*) 
                    FROM audit_events 
                    WHERE timestamp BETWEEN ? AND ?
                ''', (date_from, date_to))
                total_events = cursor.fetchone()[0]
                
                # Calculate compliance score
                compliance_score = 1.0 - (violations / max(total_events, 1))
                
                report_data = {
                    "event_counts": event_counts,
                    "violations": violations,
                    "total_events": total_events,
                    "compliance_score": compliance_score,
                    "period": f"{date_from.isoformat()} to {date_to.isoformat()}"
                }
                
                # Store report
                cursor.execute('''
                    INSERT INTO compliance_reports 
                    (id, report_type, generated_by, date_from, date_to, event_count, 
                     violations, compliance_score, report_data, status)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ''', (
                    report_id, report_type, generated_by, date_from, date_to,
                    total_events, violations, compliance_score, json.dumps(report_data), "completed"
                ))
                conn.commit()
                
                logger.info(f"Compliance report generated: {report_type}")
                return {
                    "report_id": report_id,
                    "report_type": report_type,
                    "compliance_score": compliance_score,
                    "violations": violations,
                    "total_events": total_events,
                    "generated_at": datetime.utcnow().isoformat()
                }
                
        except Exception as e:
            logger.error(f"Failed to generate compliance report: {e}")
            raise
    
    async def verify_integrity(self, event_id: str) -> Dict[str, Any]:
        """Verify audit event integrity"""
        try:
            with sqlite3.connect(self.db_path) as conn:
                cursor = conn.cursor()
                cursor.execute('''
                    SELECT * FROM audit_events WHERE id = ?
                ''', (event_id,))
                event = cursor.fetchone()
                
                if not event:
                    return {"valid": False, "error": "Event not found"}
                
                columns = [description[0] for description in cursor.description]
                event_dict = dict(zip(columns, event))
                
                # Recalculate hash
                hash_input = f"{event_dict['event_type']}:{event_dict['user_id']}:{event_dict['timestamp']}:{event_dict['details']}"
                calculated_hash = hashlib.sha256(hash_input.encode()).hexdigest()
                
                return {
                    "valid": calculated_hash == event_dict['hash_signature'],
                    "event_id": event_id,
                    "original_hash": event_dict['hash_signature'],
                    "calculated_hash": calculated_hash,
                    "timestamp": event_dict['timestamp']
                }
                
        except Exception as e:
            logger.error(f"Failed to verify integrity: {e}")
            raise
    
    async def cleanup_old_events(self, retention_days: int = 2555):
        """Clean up old audit events based on retention policy"""
        try:
            cutoff_date = datetime.utcnow() - timedelta(days=retention_days)
            
            with sqlite3.connect(self.db_path) as conn:
                cursor = conn.cursor()
                
                # Mark old events as deleted (preserve for forensic analysis)
                cursor.execute('''
                    UPDATE audit_events 
                    SET deleted_at = CURRENT_TIMESTAMP 
                    WHERE timestamp < ? AND deleted_at IS NULL
                ''', (cutoff_date,))
                
                deleted_count = cursor.rowcount
                conn.commit()
                
                logger.info(f"Marked {deleted_count} old audit events for deletion")
                return {"deleted_count": deleted_count, "cutoff_date": cutoff_date.isoformat()}
                
        except Exception as e:
            logger.error(f"Failed to cleanup old events: {e}")
            raise
    
    def _determine_severity(self, action_data) -> str:
        """Determine audit severity based on action and risk level"""
        high_risk_actions = ["legal_decision", "case_closure", "evidence_destruction"]
        high_risk_levels = ["high", "critical"]
        
        if action_data.action_type in high_risk_actions:
            return "high"
        elif action_data.risk_level in high_risk_levels:
            return "high"
        elif action_data.review_required:
            return "medium"
        else:
            return "low"
    
    def _determine_evidence_severity(self, action: str) -> str:
        """Determine severity for evidence actions"""
        critical_actions = ["destruction", "tampering", "unauthorized_access"]
        high_actions = ["modification", "deletion", "export"]
        medium_actions = ["upload", "access", "review"]
        
        if any(critical in action.lower() for critical in critical_actions):
            return "critical"
        elif any(high in action.lower() for high in high_actions):
            return "high"
        elif any(medium in action.lower() for medium in medium_actions):
            return "medium"
        else:
            return "low"
    
    def _map_evidence_action_to_type(self, action: str) -> str:
        """Map evidence action to audit event type"""
        action_mapping = {
            "upload": AuditEventType.EVIDENCE_UPLOADED,
            "access": AuditEventType.EVIDENCE_ACCESSED,
            "modify": AuditEventType.EVIDENCE_MODIFIED,
            "view": AuditEventType.EVIDENCE_ACCESSED,
            "download": AuditEventType.EVIDENCE_ACCESSED
        }
        
        for key, event_type in action_mapping.items():
            if key in action.lower():
                return event_type.value
        
        return AuditEventType.EVIDENCE_ACCESSED.value
    
    async def _link_custody_event(self, audit_event_id: str, evidence_id: str, action_data):
        """Link audit event to chain of custody"""
        # This would integrate with the chain of custody system
        pass