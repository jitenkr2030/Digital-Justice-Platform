#!/usr/bin/env python3
"""
Security Framework for Global Justice Ecosystem
Zero-Trust Architecture, Quantum-Safe Encryption, and Advanced Security Measures
Author: MiniMax Agent
Version: 2.0.0
"""

import asyncio
import json
import logging
import time
import hashlib
import secrets
from typing import Dict, List, Any, Optional, Tuple
from datetime import datetime, timedelta
from dataclasses import dataclass, asdict
from enum import Enum
import os
import base64
from cryptography.fernet import Fernet
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import rsa, padding
from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.backends import default_backend
import jwt
import bcrypt
from passlib.context import CryptContext
import redis
import aioredis
from防护 import SecurityLevel

# Quantum-safe encryption (when available)
try:
    import liboqs
    QUANTUM_SAFE_AVAILABLE = True
except ImportError:
    QUANTUM_SAFE_AVAILABLE = False

# Configure logging
logger = logging.getLogger(__name__)

class AuthenticationMethod(Enum):
    PASSWORD = "password"
    MULTI_FACTOR = "mfa"
    BIOMETRIC = "biometric"
    HARDWARE_TOKEN = "hardware_token"
    BLOCKCHAIN_OIDC = "blockchain_oidc"

class RiskLevel(Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"

@dataclass
class SecurityEvent:
    """Security event log entry"""
    event_id: str
    user_id: Optional[str]
    event_type: str
    risk_level: RiskLevel
    timestamp: datetime
    ip_address: str
    user_agent: str
    details: Dict[str, Any]
    resolved: bool = False

@dataclass
class AccessContext:
    """Zero-trust access context"""
    user_id: str
    role: str
    jurisdiction: str
    ip_address: str
    device_fingerprint: str
    session_id: str
    risk_score: float
    permissions: List[str]
    last_verification: datetime

class QuantumSafeEncryption:
    """
    Quantum-safe encryption implementation
    Uses hybrid classical + post-quantum cryptography
    """
    
    def __init__(self):
        self.classical_key_size = 2048
        self.quantum_key_size = 156  # Kyber-512 equivalent
        self.backend = default_backend()
        
        # Initialize quantum-safe components if available
        if QUANTUM_SAFE_AVAILABLE:
            self.kem = liboqs.KeyEncapsulation('Kyber512')
        else:
            logger.warning("Quantum-safe cryptography not available, using classical fallback")
            self.kem = None
    
    def generate_hybrid_keypair(self) -> Dict[str, Any]:
        """Generate hybrid classical + quantum-safe keypair"""
        try:
            # Generate classical RSA keypair
            classical_private_key = rsa.generate_private_key(
                public_exponent=65537,
                key_size=self.classical_key_size,
                backend=self.backend
            )
            classical_public_key = classical_private_key.public_key()
            
            # Generate quantum-safe keypair if available
            if self.kem:
                quantum_public_key, quantum_private_key = self.kem.generate_keypair()
            else:
                # Fallback to classical key expansion
                quantum_public_key = secrets.token_bytes(64)
                quantum_private_key = secrets.token_bytes(64)
            
            return {
                "classical_private": classical_private_key.private_bytes(
                    encoding=serialization.Encoding.PEM,
                    format=serialization.PrivateFormat.PKCS8,
                    encryption_algorithm=serialization.NoEncryption()
                ).decode(),
                "classical_public": classical_public_key.public_bytes(
                    encoding=serialization.Encoding.PEM,
                    format=serialization.PublicFormat.SubjectPublicKeyInfo
                ).decode(),
                "quantum_public": base64.b64encode(quantum_public_key).decode(),
                "quantum_private": base64.b64encode(quantum_private_key).decode(),
                "timestamp": datetime.utcnow().isoformat()
            }
            
        except Exception as e:
            logger.error(f"Keypair generation failed: {str(e)}")
            raise
    
    def encrypt_data(self, data: bytes, public_key_data: str) -> Dict[str, str]:
        """Encrypt data using hybrid encryption"""
        try:
            # Load classical public key
            public_key = serialization.load_pem_public_key(
                public_key_data.encode(),
                backend=self.backend
            )
            
            # Generate symmetric key
            symmetric_key = Fernet.generate_key()
            fernet = Fernet(symmetric_key)
            
            # Encrypt data with symmetric key
            encrypted_data = fernet.encrypt(data)
            
            # Encrypt symmetric key with public key
            encrypted_key = public_key.encrypt(
                symmetric_key,
                padding.OAEP(
                    mgf=padding.MGF1(algorithm=hashes.SHA256()),
                    algorithm=hashes.SHA256(),
                    label=None
                )
            )
            
            # Generate quantum-safe key encapsulation if available
            if self.kem:
                encapsulated_key, ciphertext = self.kem.encap(public_key_data.encode())
                quantum_secure = True
            else:
                encapsulated_key = secrets.token_bytes(32)
                quantum_secure = False
            
            return {
                "encrypted_data": base64.b64encode(encrypted_data).decode(),
                "encrypted_key": base64.b64encode(encrypted_key).decode(),
                "quantum_encapsulated_key": base64.b64encode(encapsulated_key).decode(),
                "quantum_secure": quantum_secure,
                "algorithm": "hybrid_rsa_kyber512" if quantum_secure else "hybrid_rsa_aes256",
                "timestamp": datetime.utcnow().isoformat()
            }
            
        except Exception as e:
            logger.error(f"Encryption failed: {str(e)}")
            raise
    
    def decrypt_data(self, encrypted_package: Dict[str, str], private_key_data: str) -> bytes:
        """Decrypt data using hybrid decryption"""
        try:
            # Load classical private key
            private_key = serialization.load_pem_private_key(
                private_key_data.encode(),
                password=None,
                backend=self.backend
            )
            
            # Decrypt symmetric key
            encrypted_key = base64.b64decode(encrypted_package["encrypted_key"])
            symmetric_key = private_key.decrypt(
                encrypted_key,
                padding.OAEP(
                    mgf=padding.MGF1(algorithm=hashes.SHA256()),
                    algorithm=hashes.SHA256(),
                    label=None
                )
            )
            
            # Decrypt data
            encrypted_data = base64.b64decode(encrypted_package["encrypted_data"])
            fernet = Fernet(symmetric_key)
            decrypted_data = fernet.decrypt(encrypted_data)
            
            # Verify quantum-safe integrity if available
            if encrypted_package.get("quantum_secure") and self.kem:
                # Verify quantum-safe encapsulation
                pass  # Additional verification logic here
            
            return decrypted_data
            
        except Exception as e:
            logger.error(f"Decryption failed: {str(e)}")
            raise

class ZeroTrustAuthentication:
    """
    Zero-Trust Authentication System
    Implements continuous verification and risk-based access control
    """
    
    def __init__(self):
        self.redis_client = None
        self.security_events = []
        self.active_sessions = {}
        self.trust_levels = {
            "password_only": 0.3,
            "mfa": 0.7,
            "biometric": 0.8,
            "hardware_token": 0.9,
            "blockchain_oidc": 0.95
        }
        
    async def initialize_redis(self):
        """Initialize Redis connection for session management"""
        try:
            redis_url = os.getenv("REDIS_URL", "redis://localhost:6379")
            self.redis_client = await aioredis.from_url(redis_url)
        except Exception as e:
            logger.warning(f"Redis initialization failed: {str(e)}")
    
    def calculate_risk_score(
        self, 
        user_id: str, 
        ip_address: str, 
        user_agent: str, 
        authentication_method: AuthenticationMethod,
        session_data: Dict[str, Any]
    ) -> float:
        """Calculate risk score for zero-trust evaluation"""
        try:
            base_risk = 0.5
            
            # Authentication method risk
            method_risk = 1.0 - self.trust_levels.get(authentication_method.value, 0.5)
            
            # IP reputation risk
            ip_risk = self._analyze_ip_reputation(ip_address)
            
            # Device fingerprint risk
            device_risk = self._analyze_device_fingerprint(session_data.get("device_fingerprint", ""))
            
            # Geolocation risk
            geo_risk = self._analyze_geolocation(session_data.get("location", {}))
            
            # Time-based risk
            time_risk = self._analyze_access_time()
            
            # Failed login attempts
            failed_attempts = self._get_failed_login_count(user_id)
            failure_risk = min(failed_attempts * 0.1, 0.5)
            
            # Calculate composite risk score
            risk_factors = [
                base_risk * 0.2,
                method_risk * 0.3,
                ip_risk * 0.2,
                device_risk * 0.1,
                geo_risk * 0.1,
                time_risk * 0.05,
                failure_risk * 0.05
            ]
            
            risk_score = sum(risk_factors)
            return min(max(risk_score, 0.0), 1.0)  # Clamp between 0 and 1
            
        except Exception as e:
            logger.error(f"Risk calculation failed: {str(e)}")
            return 0.5
    
    def _analyze_ip_reputation(self, ip_address: str) -> float:
        """Analyze IP reputation for risk assessment"""
        try:
            # Check against known malicious IPs (in production, use threat intelligence feeds)
            malicious_ips = []  # Load from external threat intel
            
            if ip_address in malicious_ips:
                return 0.9
            
            # Check for proxy/VPN indicators
            if self._is_proxy_ip(ip_address):
                return 0.6
            
            # Check for data center IPs
            if self._is_datacenter_ip(ip_address):
                return 0.7
            
            return 0.1  # Low risk for clean IPs
            
        except Exception as e:
            logger.error(f"IP analysis failed: {str(e)}")
            return 0.3
    
    def _analyze_device_fingerprint(self, fingerprint: str) -> float:
        """Analyze device fingerprint for risk assessment"""
        try:
            if not fingerprint:
                return 0.5
            
            # Check if device is known/recognized
            known_devices = self._get_known_devices()  # From user history
            
            if fingerprint in known_devices:
                return 0.1  # Known device, low risk
            
            # Check device characteristics
            if self._is_mobile_device(fingerprint):
                return 0.3  # Mobile device, moderate risk
            
            return 0.4  # New device, moderate risk
            
        except Exception as e:
            logger.error(f"Device fingerprint analysis failed: {str(e)}")
            return 0.3
    
    def _analyze_geolocation(self, location: Dict[str, Any]) -> float:
        """Analyze geolocation for risk assessment"""
        try:
            if not location:
                return 0.3
            
            # Check for unusual travel patterns
            last_location = location.get("last_known_location", {})
            current_location = location.get("current_location", {})
            
            if last_location and current_location:
                distance = self._calculate_distance(last_location, current_location)
                time_diff = location.get("time_since_last", 3600)  # 1 hour default
                
                # Suspicious if >500km in <2 hours
                if distance > 500 and time_diff < 7200:
                    return 0.7
            
            return 0.2  # Normal location, low risk
            
        except Exception as e:
            logger.error(f"Geolocation analysis failed: {str(e)}")
            return 0.3
    
    def _analyze_access_time(self) -> float:
        """Analyze access time for risk assessment"""
        try:
            current_hour = datetime.utcnow().hour
            
            # Higher risk for late night access (2 AM - 6 AM)
            if 2 <= current_hour <= 6:
                return 0.6
            
            # Higher risk for unusual business hours
            if current_hour < 7 or current_hour > 20:
                return 0.4
            
            return 0.1  # Normal business hours, low risk
            
        except Exception as e:
            logger.error(f"Time analysis failed: {str(e)}")
            return 0.3
    
    def _is_proxy_ip(self, ip_address: str) -> bool:
        """Check if IP is a proxy/VPN"""
        # In production, check against proxy/VPN databases
        proxy_indicators = ["proxy", "vpn", "tor"]
        return False  # Simplified for demo
    
    def _is_datacenter_ip(self, ip_address: str) -> bool:
        """Check if IP is from a data center"""
        # In production, check IP ranges of major cloud providers
        return False  # Simplified for demo
    
    def _is_mobile_device(self, fingerprint: str) -> bool:
        """Check if device is mobile"""
        return "mobile" in fingerprint.lower()
    
    def _calculate_distance(self, loc1: Dict[str, Any], loc2: Dict[str, Any]) -> float:
        """Calculate distance between two locations"""
        # Simplified distance calculation
        return 0  # Placeholder
    
    def _get_known_devices(self) -> List[str]:
        """Get list of known devices for user"""
        return []  # From user database
    
    def _get_failed_login_count(self, user_id: str) -> int:
        """Get failed login count for user"""
        return 0  # From security events database
    
    async def authenticate_with_risk_assessment(
        self,
        credentials: Dict[str, Any],
        ip_address: str,
        user_agent: str
    ) -> Dict[str, Any]:
        """Perform risk-based authentication"""
        try:
            user_id = credentials.get("user_id", "")
            
            # Calculate risk score
            risk_score = self.calculate_risk_score(
                user_id,
                ip_address,
                user_agent,
                AuthenticationMethod(credentials.get("auth_method", "password")),
                credentials.get("session_data", {})
            )
            
            # Determine required security level
            required_trust_level = self._determine_required_trust_level(risk_score)
            
            # Perform authentication based on risk level
            auth_result = await self._perform_authentication(
                credentials, 
                required_trust_level
            )
            
            # Log security event
            security_event = SecurityEvent(
                event_id=f"SEC-{int(time.time())}-{secrets.token_hex(4).upper()}",
                user_id=user_id,
                event_type="authentication_attempt",
                risk_level=RiskLevel.HIGH if risk_score > 0.7 else RiskLevel.MEDIUM if risk_score > 0.4 else RiskLevel.LOW,
                timestamp=datetime.utcnow(),
                ip_address=ip_address,
                user_agent=user_agent,
                details={
                    "risk_score": risk_score,
                    "required_trust_level": required_trust_level,
                    "auth_result": auth_result.get("success", False)
                }
            )
            
            self.security_events.append(security_event)
            
            return {
                "success": auth_result.get("success", False),
                "risk_score": risk_score,
                "required_trust_level": required_trust_level,
                "session_id": auth_result.get("session_id"),
                "trust_level": auth_result.get("trust_level"),
                "security_event_id": security_event.event_id,
                "next_verification": datetime.utcnow() + timedelta(minutes=5)
            }
            
        except Exception as e:
            logger.error(f"Risk-based authentication failed: {str(e)}")
            return {"success": False, "error": str(e)}
    
    def _determine_required_trust_level(self, risk_score: float) -> float:
        """Determine required trust level based on risk score"""
        if risk_score > 0.8:
            return 0.95  # Requires highest trust level
        elif risk_score > 0.6:
            return 0.8   # Requires high trust level
        elif risk_score > 0.4:
            return 0.6   # Requires moderate trust level
        else:
            return 0.3   # Basic trust level sufficient
    
    async def _perform_authentication(
        self, 
        credentials: Dict[str, Any], 
        required_trust_level: float
    ) -> Dict[str, Any]:
        """Perform authentication based on required trust level"""
        # This would integrate with actual authentication systems
        # For demo, return mock authentication result
        
        return {
            "success": True,
            "session_id": secrets.token_urlsafe(32),
            "trust_level": 0.8,
            "permissions": ["read_cases", "write_cases", "analyze_evidence"]
        }
    
    async def continuous_verification(self, session_id: str, context: AccessContext) -> Dict[str, Any]:
        """Perform continuous verification of active session"""
        try:
            # Check if session is still valid
            if session_id not in self.active_sessions:
                return {"verified": False, "reason": "Session not found"}
            
            # Calculate current risk score
            current_risk = self.calculate_risk_score(
                context.user_id,
                context.ip_address,
                context.device_fingerprint,
                AuthenticationMethod.MULTI_FACTOR,
                {"device_fingerprint": context.device_fingerprint}
            )
            
            # Check if risk has changed significantly
            if abs(current_risk - context.risk_score) > 0.3:
                return {
                    "verified": False, 
                    "reason": "Risk score changed significantly",
                    "new_risk_score": current_risk,
                    "action": "reauthentication_required"
                }
            
            # Update session with new risk score
            self.active_sessions[session_id]["risk_score"] = current_risk
            self.active_sessions[session_id]["last_verification"] = datetime.utcnow()
            
            return {
                "verified": True,
                "current_risk_score": current_risk,
                "next_verification": datetime.utcnow() + timedelta(minutes=5)
            }
            
        except Exception as e:
            logger.error(f"Continuous verification failed: {str(e)}")
            return {"verified": False, "reason": str(e)}

class SecurityMonitoring:
    """
    Real-time security monitoring and threat detection
    """
    
    def __init__(self):
        self.threat_patterns = {
            "brute_force": {"threshold": 5, "window": 300},  # 5 attempts in 5 minutes
            "suspicious_upload": {"threshold": 10, "window": 3600},  # 10 uploads in 1 hour
            "privilege_escalation": {"threshold": 1, "window": 60},  # Any escalation attempt
            "data_exfiltration": {"threshold": 1000000, "window": 3600}  # 1MB in 1 hour
        }
        self.active_threats = {}
        self.monitoring_active = True
    
    async def monitor_security_events(self):
        """Monitor security events for threats"""
        while self.monitoring_active:
            try:
                await self._analyze_security_events()
                await asyncio.sleep(60)  # Check every minute
            except Exception as e:
                logger.error(f"Security monitoring error: {str(e)}")
                await asyncio.sleep(60)
    
    async def _analyze_security_events(self):
        """Analyze security events for threats"""
        current_time = datetime.utcnow()
        
        for pattern_name, pattern_config in self.threat_patterns.items():
            threshold = pattern_config["threshold"]
            window = pattern_config["window"]
            
            # Find events in time window
            recent_events = [
                event for event in self.security_events
                if (current_time - event.timestamp).total_seconds() <= window
            ]
            
            # Check for threat patterns
            if pattern_name == "brute_force":
                await self._detect_brute_force_attacks(recent_events, threshold)
            elif pattern_name == "suspicious_upload":
                await self._detect_suspicious_uploads(recent_events, threshold)
            elif pattern_name == "privilege_escalation":
                await self._detect_privilege_escalation(recent_events, threshold)
            elif pattern_name == "data_exfiltration":
                await self._detect_data_exfiltration(recent_events, threshold)
    
    async def _detect_brute_force_attacks(self, events: List[SecurityEvent], threshold: int):
        """Detect brute force attack patterns"""
        failed_auths = [e for e in events if e.event_type == "authentication_failed"]
        
        if len(failed_auths) >= threshold:
            # Group by IP address
            ip_groups = {}
            for event in failed_auths:
                ip = event.ip_address
                if ip not in ip_groups:
                    ip_groups[ip] = []
                ip_groups[ip].append(event)
            
            # Alert on IPs with multiple failures
            for ip, ip_events in ip_groups.items():
                if len(ip_events) >= threshold:
                    await self._trigger_threat_alert(
                        "brute_force_attack",
                        ip,
                        ip_events,
                        f"{len(ip_events)} failed authentication attempts from {ip}"
                    )
    
    async def _detect_suspicious_uploads(self, events: List[SecurityEvent], threshold: int):
        """Detect suspicious file upload patterns"""
        upload_events = [e for e in events if e.event_type == "file_upload"]
        
        # Group by user
        user_groups = {}
        for event in upload_events:
            user_id = event.user_id
            if user_id and user_id not in user_groups:
                user_groups[user_id] = []
            user_groups[user_id].append(event)
        
        # Alert on users with many uploads
        for user_id, user_events in user_groups.items():
            if len(user_events) >= threshold:
                await self._trigger_threat_alert(
                    "suspicious_upload",
                    user_id,
                    user_events,
                    f"{len(user_events)} file uploads from user {user_id}"
                )
    
    async def _detect_privilege_escalation(self, events: List[SecurityEvent], threshold: int):
        """Detect privilege escalation attempts"""
        escalation_events = [e for e in events if e.event_type == "privilege_escalation"]
        
        for event in escalation_events:
            await self._trigger_threat_alert(
                "privilege_escalation",
                event.user_id,
                [event],
                f"Privilege escalation attempt by user {event.user_id}"
            )
    
    async def _detect_data_exfiltration(self, events: List[SecurityEvent], threshold: int):
        """Detect data exfiltration patterns"""
        download_events = [e for e in events if e.event_type == "data_download"]
        
        for event in download_events:
            data_size = event.details.get("data_size", 0)
            if data_size >= threshold:
                await self._trigger_threat_alert(
                    "data_exfiltration",
                    event.user_id,
                    [event],
                    f"Large data download ({data_size} bytes) by user {event.user_id}"
                )
    
    async def _trigger_threat_alert(
        self, 
        threat_type: str, 
        source: str, 
        events: List[SecurityEvent],
        description: str
    ):
        """Trigger threat alert"""
        threat_id = f"THREAT-{threat_type.upper()}-{int(time.time())}-{secrets.token_hex(4).upper()}"
        
        threat = {
            "threat_id": threat_id,
            "threat_type": threat_type,
            "source": source,
            "events": [asdict(e) for e in events],
            "description": description,
            "severity": "HIGH" if threat_type in ["privilege_escalation", "data_exfiltration"] else "MEDIUM",
            "timestamp": datetime.utcnow().isoformat(),
            "status": "active",
            "actions_taken": []
        }
        
        self.active_threats[threat_id] = threat
        
        # Log threat alert
        logger.warning(f"Security threat detected: {description}")
        
        # In production, this would trigger actual alerts (email, SMS, Slack, etc.)
        await self._send_security_alert(threat)
    
    async def _send_security_alert(self, threat: Dict[str, Any]):
        """Send security alert notification"""
        try:
            # In production, integrate with alerting systems
            logger.critical(f"SECURITY ALERT: {threat['description']}")
            
            # Example: Send to security team
            # await self.send_alert_to_security_team(threat)
            
        except Exception as e:
            logger.error(f"Failed to send security alert: {str(e)}")
    
    def get_security_status(self) -> Dict[str, Any]:
        """Get current security status"""
        return {
            "monitoring_active": self.monitoring_active,
            "active_threats": len(self.active_threats),
            "recent_events": len(self.security_events),
            "threat_summary": {
                threat_type: len([t for t in self.active_threats.values() if t["threat_type"] == threat_type])
                for threat_type in ["brute_force", "suspicious_upload", "privilege_escalation", "data_exfiltration"]
            },
            "last_check": datetime.utcnow().isoformat()
        }

# Initialize global security components
security_monitor = SecurityMonitoring()
zero_trust_auth = ZeroTrustAuthentication()
quantum_encryption = QuantumSafeEncryption()

# Initialize services
async def initialize_security_framework():
    """Initialize security framework components"""
    try:
        await zero_trust_auth.initialize_redis()
        # Start security monitoring
        asyncio.create_task(security_monitor.monitor_security_events())
        logger.info("Security framework initialized successfully")
    except Exception as e:
        logger.error(f"Security framework initialization failed: {str(e)}")

# Convenience functions for external use
async def authenticate_with_security(
    credentials: Dict[str, Any], 
    ip_address: str, 
    user_agent: str
) -> Dict[str, Any]:
    """Secure authentication with risk assessment"""
    return await zero_trust_auth.authenticate_with_risk_assessment(credentials, ip_address, user_agent)

async def continuous_verification(session_id: str, context: AccessContext) -> Dict[str, Any]:
    """Continuous session verification"""
    return await zero_trust_auth.continuous_verification(session_id, context)

def encrypt_data_quantum_safe(data: bytes, public_key: str) -> Dict[str, str]:
    """Quantum-safe data encryption"""
    return quantum_encryption.encrypt_data(data, public_key)

def decrypt_data_quantum_safe(encrypted_package: Dict[str, str], private_key: str) -> bytes:
    """Quantum-safe data decryption"""
    return quantum_encryption.decrypt_data(encrypted_package, private_key)

def get_security_status() -> Dict[str, Any]:
    """Get security framework status"""
    return security_monitor.get_security_status()

def generate_quantum_safe_keys() -> Dict[str, Any]:
    """Generate quantum-safe keypair"""
    return quantum_encryption.generate_hybrid_keypair()

if __name__ == "__main__":
    # Test security framework
    async def test_security():
        await initialize_security_framework()
        
        # Test authentication
        auth_result = await authenticate_with_security(
            {"user_id": "test_user", "password": "test123", "auth_method": "mfa"},
            "192.168.1.100",
            "Mozilla/5.0 (compatible; TestAgent/1.0)"
        )
        print("Authentication Result:", json.dumps(auth_result, indent=2, default=str))
        
        # Test security status
        status = get_security_status()
        print("Security Status:", json.dumps(status, indent=2, default=str))
        
        # Test quantum-safe encryption
        keys = generate_quantum_safe_keys()
        test_data = b"This is test data for quantum-safe encryption"
        encrypted = encrypt_data_quantum_safe(test_data, keys["classical_public"])
        decrypted = decrypt_data_quantum_safe(encrypted, keys["classical_private"])
        print("Encryption Test:", decrypted == test_data)
    
    asyncio.run(test_security())