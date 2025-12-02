#!/usr/bin/env python3
"""
Chain of Custody for Digital Evidence
Provides tamper-evident digital evidence tracking and verification
Author: MiniMax Agent
Version: 1.0.0
"""

from datetime import datetime, timedelta
import sqlite3
import json
import logging
import uuid
import hashlib
import os
from typing import Dict, List, Any, Optional
from enum import Enum
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import rsa, padding
from cryptography.fernet import Fernet

logger = logging.getLogger(__name__)

class CustodyStatus(str, Enum):
    """Chain of custody status"""
    ACTIVE = "active"
    TRANSFERRED = "transferred"
    ARCHIVED = "archived"
    DISPUTED = "disputed"
    DESTROYED = "destroyed"

class EvidenceType(str, Enum):
    """Types of digital evidence"""
    DOCUMENT = "document"
    IMAGE = "image"
    AUDIO = "audio"
    VIDEO = "video"
    DATABASE = "database"
    EMAIL = "email"
    SOCIAL_MEDIA = "social_media"
    METADATA = "metadata"

class IntegrityStatus(str, Enum):
    """Evidence integrity status"""
    INTACT = "intact"
    COMPROMISED = "compromised"
    QUESTIONABLE = "questionable"
    VERIFIED = "verified"

class ChainOfCustody:
    """Digital evidence chain of custody management"""
    
    def __init__(self, db_path: str = "chain_of_custody.db"):
        self.db_path = db_path
        self.cipher_suite = None  # Will be initialized with encryption key
        self.private_key = None
        self.public_key = None
        self._initialize_database()
        self._generate_signing_keys()
    
    def _initialize_database(self):
        """Initialize chain of custody database"""
        try:
            with sqlite3.connect(self.db_path) as conn:
                cursor = conn.cursor()
                
                cursor.execute('''
                    CREATE TABLE IF NOT EXISTS evidence_items (
                        id TEXT PRIMARY KEY,
                        evidence_id TEXT UNIQUE NOT NULL,
                        case_id TEXT NOT NULL,
                        evidence_type TEXT NOT NULL,
                        original_filename TEXT NOT NULL,
                        file_path TEXT NOT NULL,
                        file_size INTEGER,
                        file_hash TEXT NOT NULL,
                        file_hash_algorithm TEXT DEFAULT 'SHA-256',
                        mime_type TEXT,
                        created_by TEXT NOT NULL,
                        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                        status TEXT DEFAULT 'active',
                        integrity_status TEXT DEFAULT 'intact',
                        description TEXT,
                        tags TEXT,
                        metadata TEXT,
                        retention_period INTEGER,
                        destruction_date TIMESTAMP,
                        verification_count INTEGER DEFAULT 0,
                        last_verified_at TIMESTAMP,
                        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                    )
                ''')
                
                cursor.execute('''
                    CREATE TABLE IF NOT EXISTS custody_transfers (
                        id TEXT PRIMARY KEY,
                        evidence_id TEXT NOT NULL,
                        transfer_number INTEGER NOT NULL,
                        from_custodian TEXT,
                        to_custodian TEXT NOT NULL,
                        transfer_reason TEXT NOT NULL,
                        transfer_method TEXT NOT NULL,
                        authorization_required BOOLEAN DEFAULT TRUE,
                        authorized_by TEXT,
                        digital_signature TEXT,
                        verification_hash TEXT NOT NULL,
                        transfer_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                        receipt_timestamp TIMESTAMP,
                        location_from TEXT,
                        location_to TEXT NOT NULL,
                        environment_conditions TEXT,
                        additional_notes TEXT,
                        status TEXT DEFAULT 'pending',
                        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                        FOREIGN KEY (evidence_id) REFERENCES evidence_items (evidence_id)
                    )
                ''')
                
                cursor.execute('''
                    CREATE TABLE IF NOT EXISTS integrity_verifications (
                        id TEXT PRIMARY KEY,
                        evidence_id TEXT NOT NULL,
                        verification_method TEXT NOT NULL,
                        expected_hash TEXT NOT NULL,
                        actual_hash TEXT NOT NULL,
                        verification_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                        verified_by TEXT NOT NULL,
                        verification_status TEXT NOT NULL,
                        discrepancies TEXT,
                        location TEXT,
                        environmental_factors TEXT,
                        tools_used TEXT,
                        version_hash TEXT,
                        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                        FOREIGN KEY (evidence_id) REFERENCES evidence_items (evidence_id)
                    )
                ''')
                
                cursor.execute('''
                    CREATE TABLE IF NOT EXISTS access_logs (
                        id TEXT PRIMARY KEY,
                        evidence_id TEXT NOT NULL,
                        user_id TEXT NOT NULL,
                        user_role TEXT NOT NULL,
                        action TEXT NOT NULL,
                        ip_address TEXT,
                        user_agent TEXT,
                        access_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                        duration_minutes INTEGER,
                        location TEXT,
                        purpose TEXT,
                        legal_authority TEXT,
                        additional_notes TEXT,
                        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                        FOREIGN KEY (evidence_id) REFERENCES evidence_items (evidence_id)
                    )
                ''')
                
                cursor.execute('''
                    CREATE TABLE IF NOT EXISTS legal_holds (
                        id TEXT PRIMARY KEY,
                        evidence_id TEXT NOT NULL,
                        hold_reason TEXT NOT NULL,
                        legal_authority TEXT NOT NULL,
                        issued_by TEXT NOT NULL,
                        issued_at TIMESTAMP NOT NULL,
                        effective_from TIMESTAMP NOT NULL,
                        effective_until TIMESTAMP NOT NULL,
                        status TEXT DEFAULT 'active',
                        modifications TEXT,
                        lifted_by TEXT,
                        lifted_at TIMESTAMP,
                        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                        FOREIGN KEY (evidence_id) REFERENCES evidence_items (evidence_id)
                    )
                ''')
                
                # Create indexes
                cursor.execute('CREATE INDEX IF NOT EXISTS idx_evidence_case ON evidence_items(case_id)')
                cursor.execute('CREATE INDEX IF NOT EXISTS idx_evidence_hash ON evidence_items(file_hash)')
                cursor.execute('CREATE INDEX IF NOT EXISTS idx_custody_evidence ON custody_transfers(evidence_id)')
                cursor.execute('CREATE INDEX IF NOT EXISTS idx_custody_timestamp ON custody_transfers(transfer_timestamp)')
                cursor.execute('CREATE INDEX IF NOT EXISTS idx_integrity_evidence ON integrity_verifications(evidence_id)')
                cursor.execute('CREATE INDEX IF NOT EXISTS idx_access_evidence ON access_logs(evidence_id)')
                cursor.execute('CREATE INDEX IF NOT EXISTS idx_legal_hold_evidence ON legal_holds(evidence_id)')
                
                conn.commit()
                logger.info("Chain of custody database initialized successfully")
                
        except Exception as e:
            logger.error(f"Failed to initialize chain of custody database: {e}")
            raise
    
    def _generate_signing_keys(self):
        """Generate RSA keys for digital signatures"""
        try:
            # Generate private key
            self.private_key = rsa.generate_private_key(
                public_exponent=65537,
                key_size=2048
            )
            self.public_key = self.private_key.public_key()
            
            # Serialize public key for storage
            self.public_pem = self.public_key.public_bytes(
                encoding=serialization.Encoding.PEM,
                format=serialization.PublicFormat.SubjectPublicKeyInfo
            )
            
            logger.info("Digital signing keys generated successfully")
            
        except Exception as e:
            logger.error(f"Failed to generate signing keys: {e}")
            raise
    
    async def register_evidence(self, case_id: str, evidence_type: str, file_path: str, 
                              created_by: str, description: str = "", metadata: Dict = None) -> str:
        """Register new evidence item in chain of custody"""
        try:
            evidence_id = str(uuid.uuid4())
            
            # Calculate file hash
            file_hash = await self._calculate_file_hash(file_path)
            
            # Get file info
            file_info = await self._get_file_info(file_path)
            
            # Generate digital signature for initial custody
            signature_data = f"{evidence_id}:{case_id}:{created_by}:{datetime.utcnow()}:{file_hash}"
            digital_signature = self._create_digital_signature(signature_data)
            
            with sqlite3.connect(self.db_path) as conn:
                cursor = conn.cursor()
                cursor.execute('''
                    INSERT INTO evidence_items 
                    (evidence_id, case_id, evidence_type, original_filename, file_path,
                     file_size, file_hash, mime_type, created_by, description, metadata)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ''', (
                    evidence_id, case_id, evidence_type, file_info['filename'], file_path,
                    file_info['size'], file_hash, file_info['mime_type'], created_by,
                    description, json.dumps(metadata) if metadata else None
                ))
                
                # Create initial custody transfer record
                await self._create_custody_transfer(
                    evidence_id, None, created_by, "initial_collection",
                    "digital", digital_signature, file_hash
                )
                
                conn.commit()
                
                logger.info(f"Evidence registered: {evidence_id} for case {case_id}")
                return evidence_id
                
        except Exception as e:
            logger.error(f"Failed to register evidence: {e}")
            raise
    
    async def transfer_custody(self, evidence_id: str, to_custodian: str, 
                             transfer_reason: str, location_to: str,
                             authorized_by: Optional[str] = None) -> str:
        """Transfer custody of evidence to new custodian"""
        try:
            # Verify evidence exists and get current custodian
            current_custodian = await self._get_current_custodian(evidence_id)
            if not current_custodian:
                raise ValueError(f"Evidence {evidence_id} not found or has no custody record")
            
            # Create transfer record
            transfer_id = await self._create_custody_transfer(
                evidence_id, current_custodian['custodian_id'], to_custodian,
                transfer_reason, "transfer", authorized_by
            )
            
            logger.info(f"Custody transferred: {evidence_id} from {current_custodian['custodian_id']} to {to_custodian}")
            return transfer_id
            
        except Exception as e:
            logger.error(f"Failed to transfer custody: {e}")
            raise
    
    async def verify_integrity(self, evidence_id: str, verified_by: str, 
                             verification_method: str = "hash_verification") -> Dict[str, Any]:
        """Verify evidence integrity"""
        try:
            # Get evidence details
            evidence = await self._get_evidence_details(evidence_id)
            if not evidence:
                raise ValueError(f"Evidence {evidence_id} not found")
            
            # Perform integrity verification
            verification_result = await self._perform_integrity_check(
                evidence_id, evidence['file_path'], evidence['file_hash']
            )
            
            # Record verification
            with sqlite3.connect(self.db_path) as conn:
                cursor = conn.cursor()
                cursor.execute('''
                    INSERT INTO integrity_verifications 
                    (evidence_id, verification_method, expected_hash, actual_hash,
                     verified_by, verification_status, discrepancies)
                    VALUES (?, ?, ?, ?, ?, ?, ?)
                ''', (
                    evidence_id, verification_method, evidence['file_hash'],
                    verification_result['actual_hash'], verified_by,
                    verification_result['status'], 
                    json.dumps(verification_result.get('discrepancies', []))
                ))
                
                # Update evidence integrity status
                cursor.execute('''
                    UPDATE evidence_items 
                    SET integrity_status = ?, verification_count = verification_count + 1,
                        last_verified_at = CURRENT_TIMESTAMP
                    WHERE evidence_id = ?
                ''', (verification_result['status'], evidence_id))
                
                conn.commit()
            
            logger.info(f"Integrity verified for evidence {evidence_id}: {verification_result['status']}")
            return verification_result
            
        except Exception as e:
            logger.error(f"Failed to verify integrity: {e}")
            raise
    
    async def log_access(self, evidence_id: str, user_id: str, user_role: str,
                        action: str, ip_address: str, purpose: str = "",
                        legal_authority: str = "") -> str:
        """Log evidence access for audit trail"""
        try:
            access_id = str(uuid.uuid4())
            
            with sqlite3.connect(self.db_path) as conn:
                cursor = conn.cursor()
                cursor.execute('''
                    INSERT INTO access_logs 
                    (id, evidence_id, user_id, user_role, action, ip_address, purpose, legal_authority)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                ''', (
                    access_id, evidence_id, user_id, user_role, action, ip_address, purpose, legal_authority
                ))
                conn.commit()
            
            logger.info(f"Access logged: {action} of evidence {evidence_id} by {user_id}")
            return access_id
            
        except Exception as e:
            logger.error(f"Failed to log access: {e}")
            raise
    
    async def get_chain_of_custody_timeline(self, evidence_id: str) -> List[Dict[str, Any]]:
        """Get complete chain of custody timeline for evidence"""
        try:
            with sqlite3.connect(self.db_path) as conn:
                cursor = conn.cursor()
                
                # Get custody transfers
                cursor.execute('''
                    SELECT * FROM custody_transfers 
                    WHERE evidence_id = ?
                    ORDER BY transfer_timestamp ASC
                ''', (evidence_id,))
                transfers = cursor.fetchall()
                
                # Get integrity verifications
                cursor.execute('''
                    SELECT * FROM integrity_verifications 
                    WHERE evidence_id = ?
                    ORDER BY verification_timestamp ASC
                ''', (evidence_id,))
                verifications = cursor.fetchall()
                
                # Get access logs
                cursor.execute('''
                    SELECT * FROM access_logs 
                    WHERE evidence_id = ?
                    ORDER BY access_timestamp ASC
                ''', (evidence_id,))
                accesses = cursor.fetchall()
                
                # Combine and sort by timestamp
                timeline = []
                
                for transfer in transfers:
                    timeline.append({
                        "type": "custody_transfer",
                        "timestamp": transfer[10],  # transfer_timestamp
                        "data": dict(zip([desc[0] for desc in cursor.description], transfer))
                    })
                
                for verification in verifications:
                    timeline.append({
                        "type": "integrity_verification",
                        "timestamp": verification[4],  # verification_timestamp
                        "data": dict(zip([desc[0] for desc in cursor.description], verification))
                    })
                
                for access in accesses:
                    timeline.append({
                        "type": "access_log",
                        "timestamp": access[6],  # access_timestamp
                        "data": dict(zip([desc[0] for desc in cursor.description], access))
                    })
                
                # Sort by timestamp
                timeline.sort(key=lambda x: x["timestamp"])
                
                return timeline
                
        except Exception as e:
            logger.error(f"Failed to get chain of custody timeline: {e}")
            raise
    
    async def apply_legal_hold(self, evidence_id: str, hold_reason: str, 
                             legal_authority: str, issued_by: str,
                             effective_until: datetime) -> str:
        """Apply legal hold to evidence"""
        try:
            hold_id = str(uuid.uuid4())
            effective_from = datetime.utcnow()
            
            with sqlite3.connect(self.db_path) as conn:
                cursor = conn.cursor()
                cursor.execute('''
                    INSERT INTO legal_holds 
                    (id, evidence_id, hold_reason, legal_authority, issued_by,
                     issued_at, effective_from, effective_until)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                ''', (
                    hold_id, evidence_id, hold_reason, legal_authority, issued_by,
                    datetime.utcnow(), effective_from, effective_until
                ))
                conn.commit()
            
            logger.info(f"Legal hold applied to evidence {evidence_id}: {hold_reason}")
            return hold_id
            
        except Exception as e:
            logger.error(f"Failed to apply legal hold: {e}")
            raise
    
    async def generate_custody_certificate(self, evidence_id: str) -> Dict[str, Any]:
        """Generate digital custody certificate"""
        try:
            # Get evidence details
            evidence = await self._get_evidence_details(evidence_id)
            if not evidence:
                raise ValueError(f"Evidence {evidence_id} not found")
            
            # Get custody timeline
            timeline = await self.get_chain_of_custody_timeline(evidence_id)
            
            # Create certificate data
            certificate_data = {
                "certificate_id": str(uuid.uuid4()),
                "evidence_id": evidence_id,
                "case_id": evidence['case_id'],
                "evidence_type": evidence['evidence_type'],
                "original_hash": evidence['file_hash'],
                "custody_timeline": timeline,
                "current_custodian": await self._get_current_custodian(evidence_id),
                "integrity_status": evidence['integrity_status'],
                "legal_holds": await self._get_active_legal_holds(evidence_id),
                "generated_at": datetime.utcnow().isoformat(),
                "digital_signature": self._create_digital_signature(
                    json.dumps({
                        "evidence_id": evidence_id,
                        "hash": evidence['file_hash'],
                        "timeline_length": len(timeline),
                        "generated_at": datetime.utcnow().isoformat()
                    })
                )
            }
            
            logger.info(f"Custody certificate generated for evidence {evidence_id}")
            return certificate_data
            
        except Exception as e:
            logger.error(f"Failed to generate custody certificate: {e}")
            raise
    
    # Helper methods
    async def _calculate_file_hash(self, file_path: str) -> str:
        """Calculate SHA-256 hash of file"""
        sha256_hash = hashlib.sha256()
        with open(file_path, "rb") as f:
            for byte_block in iter(lambda: f.read(4096), b""):
                sha256_hash.update(byte_block)
        return sha256_hash.hexdigest()
    
    async def _get_file_info(self, file_path: str) -> Dict[str, Any]:
        """Get file information"""
        stat = os.stat(file_path)
        return {
            "filename": os.path.basename(file_path),
            "size": stat.st_size,
            "mime_type": "application/octet-stream"  # Would use python-magic in production
        }
    
    def _create_digital_signature(self, data: str) -> str:
        """Create digital signature using RSA private key"""
        try:
            signature = self.private_key.sign(
                data.encode(),
                padding.PSS(
                    mgf=padding.MGF1(hashes.SHA256()),
                    salt_length=padding.PSS.MAX_LENGTH
                ),
                hashes.SHA256()
            )
            return signature.hex()
        except Exception as e:
            logger.error(f"Failed to create digital signature: {e}")
            raise
    
    async def _create_custody_transfer(self, evidence_id: str, from_custodian: Optional[str],
                                     to_custodian: str, transfer_reason: str, transfer_method: str,
                                     digital_signature: Optional[str] = None, 
                                     verification_hash: Optional[str] = None) -> str:
        """Create custody transfer record"""
        try:
            transfer_id = str(uuid.uuid4())
            
            # Get transfer number
            with sqlite3.connect(self.db_path) as conn:
                cursor = conn.cursor()
                cursor.execute('''
                    SELECT COALESCE(MAX(transfer_number), 0) + 1 
                    FROM custody_transfers WHERE evidence_id = ?
                ''', (evidence_id,))
                transfer_number = cursor.fetchone()[0]
            
            with sqlite3.connect(self.db_path) as conn:
                cursor = conn.cursor()
                cursor.execute('''
                    INSERT INTO custody_transfers 
                    (id, evidence_id, transfer_number, from_custodian, to_custodian,
                     transfer_reason, transfer_method, digital_signature, verification_hash)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                ''', (
                    transfer_id, evidence_id, transfer_number, from_custodian, to_custodian,
                    transfer_reason, transfer_method, digital_signature, verification_hash
                ))
                conn.commit()
            
            return transfer_id
            
        except Exception as e:
            logger.error(f"Failed to create custody transfer: {e}")
            raise
    
    async def _get_current_custodian(self, evidence_id: str) -> Optional[Dict[str, Any]]:
        """Get current custodian of evidence"""
        try:
            with sqlite3.connect(self.db_path) as conn:
                cursor = conn.cursor()
                cursor.execute('''
                    SELECT * FROM custody_transfers 
                    WHERE evidence_id = ? AND status = 'completed'
                    ORDER BY transfer_timestamp DESC LIMIT 1
                ''', (evidence_id,))
                result = cursor.fetchone()
                
                if result:
                    columns = [desc[0] for desc in cursor.description]
                    return dict(zip(columns, result))
                
                return None
                
        except Exception as e:
            logger.error(f"Failed to get current custodian: {e}")
            raise
    
    async def _get_evidence_details(self, evidence_id: str) -> Optional[Dict[str, Any]]:
        """Get evidence details"""
        try:
            with sqlite3.connect(self.db_path) as conn:
                cursor = conn.cursor()
                cursor.execute('''
                    SELECT * FROM evidence_items WHERE evidence_id = ?
                ''', (evidence_id,))
                result = cursor.fetchone()
                
                if result:
                    columns = [desc[0] for desc in cursor.description]
                    evidence = dict(zip(columns, result))
                    evidence['metadata'] = json.loads(evidence['metadata']) if evidence['metadata'] else None
                    return evidence
                
                return None
                
        except Exception as e:
            logger.error(f"Failed to get evidence details: {e}")
            raise
    
    async def _perform_integrity_check(self, evidence_id: str, file_path: str, 
                                     expected_hash: str) -> Dict[str, Any]:
        """Perform integrity verification"""
        try:
            actual_hash = await self._calculate_file_hash(file_path)
            
            if actual_hash == expected_hash:
                return {
                    "status": "intact",
                    "expected_hash": expected_hash,
                    "actual_hash": actual_hash,
                    "discrepancies": []
                }
            else:
                return {
                    "status": "compromised",
                    "expected_hash": expected_hash,
                    "actual_hash": actual_hash,
                    "discrepancies": ["Hash mismatch detected"]
                }
                
        except Exception as e:
            logger.error(f"Failed to perform integrity check: {e}")
            return {
                "status": "questionable",
                "expected_hash": expected_hash,
                "actual_hash": "error",
                "discrepancies": [f"Verification error: {str(e)}"]
            }
    
    async def _get_active_legal_holds(self, evidence_id: str) -> List[Dict[str, Any]]:
        """Get active legal holds for evidence"""
        try:
            with sqlite3.connect(self.db_path) as conn:
                cursor = conn.cursor()
                cursor.execute('''
                    SELECT * FROM legal_holds 
                    WHERE evidence_id = ? AND status = 'active'
                    AND effective_until > CURRENT_TIMESTAMP
                ''', (evidence_id,))
                
                columns = [desc[0] for desc in cursor.description]
                holds = []
                for row in cursor.fetchall():
                    holds.append(dict(zip(columns, row)))
                
                return holds
                
        except Exception as e:
            logger.error(f"Failed to get active legal holds: {e}")
            return []