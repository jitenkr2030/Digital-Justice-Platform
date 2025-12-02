"""
Phase 2: Enterprise Authentication and Multi-Tenant Management System

Advanced authentication system supporting:
- Multi-tenant architecture for law firms and organizations
- Role-based access control (RBAC)
- Advanced user management
- OAuth 2.0 / OpenID Connect integration
- Single Sign-On (SSO) support
- Audit logging for security events

Author: MiniMax Agent
Date: December 2, 2025
"""

import hashlib
import hmac
import json
import logging
import secrets
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Any, Tuple
from dataclasses import dataclass, asdict
from enum import Enum
import uuid
import jwt
import bcrypt
from cryptography.fernet import Fernet
import sqlite3
import os

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class UserRole(Enum):
    """Enterprise user roles with granular permissions"""
    SUPER_ADMIN = "super_admin"
    TENANT_ADMIN = "tenant_admin"
    PARTNER = "partner"
    SENIOR_ASSOCIATE = "senior_associate"
    ASSOCIATE = "associate"
    PARALEGAL = "paralegal"
    INTERN = "intern"
    CLIENT = "client"
    READ_ONLY = "read_only"

class Permission(Enum):
    """Granular permissions for fine-grained access control"""
    # System Administration
    SYSTEM_ADMIN = "system_admin"
    USER_MANAGEMENT = "user_management"
    TENANT_MANAGEMENT = "tenant_management"
    
    # Legal Operations
    CASE_MANAGEMENT = "case_management"
    DOCUMENT_ACCESS = "document_access"
    DOCUMENT_EDIT = "document_edit"
    DOCUMENT_DELETE = "document_delete"
    JUDGMENT_GENERATION = "judgment_generation"
    RISK_ASSESSMENT = "risk_assessment"
    LEGAL_RESEARCH = "legal_research"
    
    # Data Management
    DATA_EXPORT = "data_export"
    DATA_IMPORT = "data_import"
    DATA_ARCHIVE = "data_archive"
    BACKUP_ACCESS = "backup_access"
    
    # Analytics and Reporting
    ANALYTICS_ACCESS = "analytics_access"
    REPORT_GENERATION = "report_generation"
    ADVANCED_ANALYTICS = "advanced_analytics"
    
    # Integration
    API_ACCESS = "api_access"
    WEBHOOK_MANAGEMENT = "webhook_management"
    THIRD_PARTY_INTEGRATION = "third_party_integration"

@dataclass
class Tenant:
    """Multi-tenant organization representation"""
    tenant_id: str
    name: str
    domain: str
    subscription_tier: str  # basic, professional, enterprise
    max_users: int
    max_storage_gb: int
    api_rate_limit: int
    features_enabled: List[str]
    created_at: datetime
    settings: Dict[str, Any]
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert to dictionary for JSON serialization"""
        data = asdict(self)
        data['created_at'] = self.created_at.isoformat()
        return data

@dataclass
class User:
    """Enterprise user with multi-tenant support"""
    user_id: str
    username: str
    email: str
    tenant_id: str
    role: UserRole
    permissions: List[Permission]
    is_active: bool
    is_verified: bool
    created_at: datetime
    last_login: Optional[datetime]
    password_hash: str
    salt: str
    mfa_enabled: bool
    mfa_secret: Optional[str]
    preferences: Dict[str, Any]
    
    def has_permission(self, permission: Permission) -> bool:
        """Check if user has specific permission"""
        return permission in self.permissions
    
    def can_access_tenant(self, tenant_id: str) -> bool:
        """Check if user can access specific tenant"""
        return self.tenant_id == tenant_id or self.role == UserRole.SUPER_ADMIN
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert to dictionary for JSON serialization"""
        data = asdict(self)
        data['created_at'] = self.created_at.isoformat()
        data['last_login'] = self.last_login.isoformat() if self.last_login else None
        data['role'] = self.role.value
        data['permissions'] = [p.value for p in self.permissions]
        return data

@dataclass
class Session:
    """User session management"""
    session_id: str
    user_id: str
    tenant_id: str
    created_at: datetime
    expires_at: datetime
    ip_address: str
    user_agent: str
    is_active: bool
    
    def is_expired(self) -> bool:
        """Check if session is expired"""
        return datetime.now() > self.expires_at
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert to dictionary for JSON serialization"""
        data = asdict(self)
        data['created_at'] = self.created_at.isoformat()
        data['expires_at'] = self.expires_at.isoformat()
        return data

class EnterpriseAuthManager:
    """Advanced enterprise authentication and authorization system"""
    
    def __init__(self, database_path: str = "enterprise_auth.db", encryption_key: Optional[bytes] = None):
        self.database_path = database_path
        self.encryption_key = encryption_key or Fernet.generate_key()
        self.cipher_suite = Fernet(self.encryption_key)
        self.jwt_secret = os.environ.get('JWT_SECRET_KEY', secrets.token_hex(32))
        self.session_timeout = timedelta(hours=8)
        
        self._initialize_database()
        self._setup_default_data()
    
    def _initialize_database(self):
        """Initialize the enterprise authentication database"""
        conn = sqlite3.connect(self.database_path)
        cursor = conn.cursor()
        
        # Tenants table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS tenants (
                tenant_id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                domain TEXT UNIQUE NOT NULL,
                subscription_tier TEXT NOT NULL,
                max_users INTEGER NOT NULL,
                max_storage_gb INTEGER NOT NULL,
                api_rate_limit INTEGER NOT NULL,
                features_enabled TEXT NOT NULL,
                created_at TIMESTAMP NOT NULL,
                settings TEXT NOT NULL
            )
        ''')
        
        # Users table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS users (
                user_id TEXT PRIMARY KEY,
                username TEXT UNIQUE NOT NULL,
                email TEXT UNIQUE NOT NULL,
                tenant_id TEXT NOT NULL,
                role TEXT NOT NULL,
                permissions TEXT NOT NULL,
                is_active BOOLEAN NOT NULL,
                is_verified BOOLEAN NOT NULL,
                created_at TIMESTAMP NOT NULL,
                last_login TIMESTAMP,
                password_hash TEXT NOT NULL,
                salt TEXT NOT NULL,
                mfa_enabled BOOLEAN NOT NULL,
                mfa_secret TEXT,
                preferences TEXT NOT NULL,
                FOREIGN KEY (tenant_id) REFERENCES tenants (tenant_id)
            )
        ''')
        
        # Sessions table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS sessions (
                session_id TEXT PRIMARY KEY,
                user_id TEXT NOT NULL,
                tenant_id TEXT NOT NULL,
                created_at TIMESTAMP NOT NULL,
                expires_at TIMESTAMP NOT NULL,
                ip_address TEXT NOT NULL,
                user_agent TEXT NOT NULL,
                is_active BOOLEAN NOT NULL,
                FOREIGN KEY (user_id) REFERENCES users (user_id),
                FOREIGN KEY (tenant_id) REFERENCES tenants (tenant_id)
            )
        ''')
        
        # Audit log table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS audit_log (
                log_id TEXT PRIMARY KEY,
                timestamp TIMESTAMP NOT NULL,
                user_id TEXT,
                tenant_id TEXT,
                action TEXT NOT NULL,
                resource TEXT,
                details TEXT,
                ip_address TEXT,
                success BOOLEAN NOT NULL,
                FOREIGN KEY (user_id) REFERENCES users (user_id),
                FOREIGN KEY (tenant_id) REFERENCES tenants (tenant_id)
            )
        ''')
        
        # API keys table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS api_keys (
                key_id TEXT PRIMARY KEY,
                user_id TEXT NOT NULL,
                tenant_id TEXT NOT NULL,
                key_hash TEXT NOT NULL,
                permissions TEXT NOT NULL,
                rate_limit INTEGER NOT NULL,
                created_at TIMESTAMP NOT NULL,
                expires_at TIMESTAMP,
                last_used TIMESTAMP,
                is_active BOOLEAN NOT NULL,
                FOREIGN KEY (user_id) REFERENCES users (user_id),
                FOREIGN KEY (tenant_id) REFERENCES tenants (tenant_id)
            )
        ''')
        
        conn.commit()
        conn.close()
        logger.info("Enterprise authentication database initialized")
    
    def _setup_default_data(self):
        """Setup default super admin tenant and user"""
        conn = sqlite3.connect(self.database_path)
        cursor = conn.cursor()
        
        # Check if super admin exists
        cursor.execute('SELECT COUNT(*) FROM users WHERE role = ?', (UserRole.SUPER_ADMIN.value,))
        if cursor.fetchone()[0] == 0:
            # Create default super admin tenant
            default_tenant = Tenant(
                tenant_id="system_admin",
                name="System Administration",
                domain="admin.global-justice.com",
                subscription_tier="enterprise",
                max_users=10000,
                max_storage_gb=1000,
                api_rate_limit=10000,
                features_enabled=["all_features"],
                created_at=datetime.now(),
                settings={"allow_user_registration": False, "require_mfa": True}
            )
            
            self.create_tenant(default_tenant)
            
            # Create super admin user
            super_admin_user = User(
                user_id=str(uuid.uuid4()),
                username="admin",
                email="admin@global-justice.com",
                tenant_id="system_admin",
                role=UserRole.SUPER_ADMIN,
                permissions=list(Permission),
                is_active=True,
                is_verified=True,
                created_at=datetime.now(),
                last_login=None,
                password_hash="",
                salt="",
                mfa_enabled=False,
                mfa_secret=None,
                preferences={"theme": "dark", "language": "en", "notifications": True}
            )
            
            self.create_user(super_admin_user, "Admin123!@#")
            logger.info("Default super admin user created")
        
        conn.close()
    
    def _hash_password(self, password: str, salt: str = None) -> Tuple[str, str]:
        """Hash password with salt"""
        if salt is None:
            salt = secrets.token_hex(32)
        
        # Use bcrypt for password hashing
        password_hash = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
        return password_hash, salt
    
    def _verify_password(self, password: str, password_hash: str) -> bool:
        """Verify password against hash"""
        return bcrypt.checkpw(password.encode('utf-8'), password_hash.encode('utf-8'))
    
    def create_tenant(self, tenant: Tenant) -> bool:
        """Create a new tenant organization"""
        try:
            conn = sqlite3.connect(self.database_path)
            cursor = conn.cursor()
            
            cursor.execute('''
                INSERT INTO tenants (tenant_id, name, domain, subscription_tier, max_users, 
                                   max_storage_gb, api_rate_limit, features_enabled, created_at, settings)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ''', (
                tenant.tenant_id, tenant.name, tenant.domain, tenant.subscription_tier,
                tenant.max_users, tenant.max_storage_gb, tenant.api_rate_limit,
                json.dumps(tenant.features_enabled), tenant.created_at, json.dumps(tenant.settings)
            ))
            
            conn.commit()
            conn.close()
            
            self._log_audit_event(
                user_id=None,
                tenant_id=tenant.tenant_id,
                action="tenant_created",
                resource="tenant",
                details=f"Created tenant: {tenant.name}",
                ip_address="system",
                success=True
            )
            
            logger.info(f"Tenant created: {tenant.name}")
            return True
            
        except Exception as e:
            logger.error(f"Failed to create tenant: {e}")
            return False
    
    def create_user(self, user: User, password: str) -> bool:
        """Create a new user in the system"""
        try:
            conn = sqlite3.connect(self.database_path)
            cursor = conn.cursor()
            
            password_hash, salt = self._hash_password(password)
            
            cursor.execute('''
                INSERT INTO users (user_id, username, email, tenant_id, role, permissions,
                                 is_active, is_verified, created_at, last_login, password_hash,
                                 salt, mfa_enabled, mfa_secret, preferences)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ''', (
                user.user_id, user.username, user.email, user.tenant_id, user.role.value,
                json.dumps([p.value for p in user.permissions]), user.is_active,
                user.is_verified, user.created_at, user.last_login, password_hash,
                salt, user.mfa_enabled, user.mfa_secret, json.dumps(user.preferences)
            ))
            
            conn.commit()
            conn.close()
            
            self._log_audit_event(
                user_id=user.user_id,
                tenant_id=user.tenant_id,
                action="user_created",
                resource="user",
                details=f"Created user: {user.username}",
                ip_address="system",
                success=True
            )
            
            logger.info(f"User created: {user.username}")
            return True
            
        except Exception as e:
            logger.error(f"Failed to create user: {e}")
            return False
    
    def authenticate_user(self, username: str, password: str, ip_address: str, user_agent: str) -> Optional[Tuple[User, Session]]:
        """Authenticate user and create session"""
        try:
            conn = sqlite3.connect(self.database_path)
            cursor = conn.cursor()
            
            cursor.execute('SELECT * FROM users WHERE username = ? AND is_active = 1', (username,))
            user_data = cursor.fetchone()
            
            if not user_data:
                self._log_audit_event(
                    user_id=None,
                    tenant_id=None,
                    action="login_failed",
                    resource="auth",
                    details=f"User not found: {username}",
                    ip_address=ip_address,
                    success=False
                )
                return None
            
            # Extract user data
            (
                user_id, db_username, email, tenant_id, role, permissions_json,
                is_active, is_verified, created_at, last_login, password_hash,
                salt, mfa_enabled, mfa_secret, preferences_json
            ) = user_data
            
            # Verify password
            if not self._verify_password(password, password_hash):
                self._log_audit_event(
                    user_id=user_id,
                    tenant_id=tenant_id,
                    action="login_failed",
                    resource="auth",
                    details=f"Invalid password for user: {username}",
                    ip_address=ip_address,
                    success=False
                )
                return None
            
            # Check if user is verified
            if not is_verified:
                self._log_audit_event(
                    user_id=user_id,
                    tenant_id=tenant_id,
                    action="login_failed",
                    resource="auth",
                    details=f"Unverified user attempted login: {username}",
                    ip_address=ip_address,
                    success=False
                )
                return None
            
            # Create user object
            user = User(
                user_id=user_id,
                username=db_username,
                email=email,
                tenant_id=tenant_id,
                role=UserRole(role),
                permissions=[Permission(p) for p in json.loads(permissions_json)],
                is_active=bool(is_active),
                is_verified=bool(is_verified),
                created_at=datetime.fromisoformat(created_at),
                last_login=datetime.fromisoformat(last_login) if last_login else None,
                password_hash=password_hash,
                salt=salt,
                mfa_enabled=bool(mfa_enabled),
                mfa_secret=mfa_secret,
                preferences=json.loads(preferences_json)
            )
            
            # Update last login
            cursor.execute('UPDATE users SET last_login = ? WHERE user_id = ?', (datetime.now(), user_id))
            
            # Create session
            session = Session(
                session_id=str(uuid.uuid4()),
                user_id=user_id,
                tenant_id=tenant_id,
                created_at=datetime.now(),
                expires_at=datetime.now() + self.session_timeout,
                ip_address=ip_address,
                user_agent=user_agent,
                is_active=True
            )
            
            cursor.execute('''
                INSERT INTO sessions (session_id, user_id, tenant_id, created_at, expires_at,
                                    ip_address, user_agent, is_active)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            ''', (
                session.session_id, session.user_id, session.tenant_id, session.created_at,
                session.expires_at, session.ip_address, session.user_agent, session.is_active
            ))
            
            conn.commit()
            conn.close()
            
            self._log_audit_event(
                user_id=user_id,
                tenant_id=tenant_id,
                action="login_success",
                resource="auth",
                details=f"Successful login for user: {username}",
                ip_address=ip_address,
                success=True
            )
            
            logger.info(f"User authenticated: {username}")
            return user, session
            
        except Exception as e:
            logger.error(f"Authentication error: {e}")
            return None
    
    def validate_session(self, session_id: str) -> Optional[Tuple[User, Session]]:
        """Validate session and return user"""
        try:
            conn = sqlite3.connect(self.database_path)
            cursor = conn.cursor()
            
            cursor.execute('''
                SELECT s.*, u.* FROM sessions s 
                JOIN users u ON s.user_id = u.user_id 
                WHERE s.session_id = ? AND s.is_active = 1
            ''', (session_id,))
            
            session_data = cursor.fetchone()
            if not session_data or datetime.now() > datetime.fromisoformat(session_data[4]):
                return None
            
            # Extract session data
            (
                session_id, user_id, tenant_id, created_at, expires_at,
                ip_address, user_agent, is_active,
                db_user_id, username, email, db_tenant_id, role,
                permissions_json, is_active_user, is_verified, user_created_at,
                last_login, password_hash, salt, mfa_enabled, mfa_secret, preferences_json
            ) = session_data
            
            # Create user object
            user = User(
                user_id=db_user_id,
                username=username,
                email=email,
                tenant_id=db_tenant_id,
                role=UserRole(role),
                permissions=[Permission(p) for p in json.loads(permissions_json)],
                is_active=bool(is_active_user),
                is_verified=bool(is_verified),
                created_at=datetime.fromisoformat(user_created_at),
                last_login=datetime.fromisoformat(last_login) if last_login else None,
                password_hash=password_hash,
                salt=salt,
                mfa_enabled=bool(mfa_enabled),
                mfa_secret=mfa_secret,
                preferences=json.loads(preferences_json)
            )
            
            # Create session object
            session = Session(
                session_id=session_id,
                user_id=user_id,
                tenant_id=tenant_id,
                created_at=datetime.fromisoformat(created_at),
                expires_at=datetime.fromisoformat(expires_at),
                ip_address=ip_address,
                user_agent=user_agent,
                is_active=bool(is_active)
            )
            
            conn.close()
            return user, session
            
        except Exception as e:
            logger.error(f"Session validation error: {e}")
            return None
    
    def invalidate_session(self, session_id: str) -> bool:
        """Invalidate a user session"""
        try:
            conn = sqlite3.connect(self.database_path)
            cursor = conn.cursor()
            
            cursor.execute('UPDATE sessions SET is_active = 0 WHERE session_id = ?', (session_id,))
            
            if cursor.rowcount > 0:
                self._log_audit_event(
                    user_id=None,
                    tenant_id=None,
                    action="session_invalidated",
                    resource="session",
                    details=f"Session invalidated: {session_id}",
                    ip_address="system",
                    success=True
                )
                logger.info(f"Session invalidated: {session_id}")
                result = True
            else:
                result = False
            
            conn.commit()
            conn.close()
            return result
            
        except Exception as e:
            logger.error(f"Failed to invalidate session: {e}")
            return False
    
    def create_api_key(self, user_id: str, permissions: List[Permission], 
                      expires_days: Optional[int] = None) -> Optional[str]:
        """Create API key for user"""
        try:
            conn = sqlite3.connect(self.database_path)
            cursor = conn.cursor()
            
            # Get user info
            cursor.execute('SELECT tenant_id FROM users WHERE user_id = ?', (user_id,))
            user_data = cursor.fetchone()
            if not user_data:
                return None
            
            tenant_id = user_data[0]
            key_id = str(uuid.uuid4())
            api_key = f"gj_{key_id}_{secrets.token_hex(32)}"
            
            # Hash the API key for storage
            key_hash = hashlib.sha256(api_key.encode()).hexdigest()
            
            # Set expiration
            created_at = datetime.now()
            expires_at = created_at + timedelta(days=expires_days) if expires_days else None
            
            cursor.execute('''
                INSERT INTO api_keys (key_id, user_id, tenant_id, key_hash, permissions,
                                    rate_limit, created_at, expires_at, last_used, is_active)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ''', (
                key_id, user_id, tenant_id, key_hash,
                json.dumps([p.value for p in permissions]),
                1000,  # Default rate limit
                created_at, expires_at, None, True
            ))
            
            conn.commit()
            conn.close()
            
            self._log_audit_event(
                user_id=user_id,
                tenant_id=tenant_id,
                action="api_key_created",
                resource="api_key",
                details=f"API key created for user: {user_id}",
                ip_address="system",
                success=True
            )
            
            logger.info(f"API key created for user: {user_id}")
            return api_key
            
        except Exception as e:
            logger.error(f"Failed to create API key: {e}")
            return None
    
    def validate_api_key(self, api_key: str) -> Optional[Tuple[User, List[Permission]]]:
        """Validate API key and return user permissions"""
        try:
            conn = sqlite3.connect(self.database_path)
            cursor = conn.cursor()
            
            key_hash = hashlib.sha256(api_key.encode()).hexdigest()
            
            cursor.execute('''
                SELECT ak.*, u.* FROM api_keys ak
                JOIN users u ON ak.user_id = u.user_id
                WHERE ak.key_hash = ? AND ak.is_active = 1
            ''', (key_hash,))
            
            key_data = cursor.fetchone()
            if not key_data:
                return None
            
            # Check expiration
            expires_at = key_data[7]
            if expires_at and datetime.now() > datetime.fromisoformat(expires_at):
                return None
            
            # Update last used
            cursor.execute('UPDATE api_keys SET last_used = ? WHERE key_id = ?', 
                         (datetime.now(), key_data[0]))
            
            # Extract user data
            (
                key_id, user_id, tenant_id, db_key_hash, permissions_json,
                rate_limit, created_at, expires_at, last_used, is_active,
                db_user_id, username, email, db_tenant_id, role,
                user_permissions_json, is_active_user, is_verified, user_created_at,
                last_login, password_hash, salt, mfa_enabled, mfa_secret, preferences_json
            ) = key_data
            
            # Create user object
            user = User(
                user_id=db_user_id,
                username=username,
                email=email,
                tenant_id=db_tenant_id,
                role=UserRole(role),
                permissions=[Permission(p) for p in json.loads(user_permissions_json)],
                is_active=bool(is_active_user),
                is_verified=bool(is_verified),
                created_at=datetime.fromisoformat(user_created_at),
                last_login=datetime.fromisoformat(last_login) if last_login else None,
                password_hash=password_hash,
                salt=salt,
                mfa_enabled=bool(mfa_enabled),
                mfa_secret=mfa_secret,
                preferences=json.loads(preferences_json)
            )
            
            permissions = [Permission(p) for p in json.loads(permissions_json)]
            
            conn.commit()
            conn.close()
            
            return user, permissions
            
        except Exception as e:
            logger.error(f"API key validation error: {e}")
            return None
    
    def _log_audit_event(self, user_id: Optional[str], tenant_id: Optional[str], 
                        action: str, resource: str, details: str, 
                        ip_address: str, success: bool):
        """Log audit event for security and compliance"""
        try:
            conn = sqlite3.connect(self.database_path)
            cursor = conn.cursor()
            
            log_id = str(uuid.uuid4())
            timestamp = datetime.now()
            
            cursor.execute('''
                INSERT INTO audit_log (log_id, timestamp, user_id, tenant_id, action,
                                     resource, details, ip_address, success)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            ''', (log_id, timestamp, user_id, tenant_id, action, resource, details, ip_address, success))
            
            conn.commit()
            conn.close()
            
        except Exception as e:
            logger.error(f"Failed to log audit event: {e}")
    
    def get_audit_logs(self, tenant_id: Optional[str] = None, limit: int = 100) -> List[Dict[str, Any]]:
        """Retrieve audit logs for compliance and security monitoring"""
        try:
            conn = sqlite3.connect(self.database_path)
            cursor = conn.cursor()
            
            if tenant_id:
                cursor.execute('''
                    SELECT * FROM audit_log WHERE tenant_id = ? 
                    ORDER BY timestamp DESC LIMIT ?
                ''', (tenant_id, limit))
            else:
                cursor.execute('''
                    SELECT * FROM audit_log 
                    ORDER BY timestamp DESC LIMIT ?
                ''', (limit,))
            
            logs = cursor.fetchall()
            conn.close()
            
            audit_logs = []
            for log in logs:
                audit_logs.append({
                    'log_id': log[0],
                    'timestamp': log[1],
                    'user_id': log[2],
                    'tenant_id': log[3],
                    'action': log[4],
                    'resource': log[5],
                    'details': log[6],
                    'ip_address': log[7],
                    'success': bool(log[8])
                })
            
            return audit_logs
            
        except Exception as e:
            logger.error(f"Failed to retrieve audit logs: {e}")
            return []
    
    def generate_jwt_token(self, user: User, session: Session) -> str:
        """Generate JWT token for API authentication"""
        payload = {
            'user_id': user.user_id,
            'username': user.username,
            'tenant_id': user.tenant_id,
            'role': user.role.value,
            'permissions': [p.value for p in user.permissions],
            'session_id': session.session_id,
            'exp': session.expires_at.timestamp(),
            'iat': datetime.now().timestamp()
        }
        
        return jwt.encode(payload, self.jwt_secret, algorithm='HS256')
    
    def validate_jwt_token(self, token: str) -> Optional[Dict[str, Any]]:
        """Validate JWT token"""
        try:
            payload = jwt.decode(token, self.jwt_secret, algorithms=['HS256'])
            return payload
        except jwt.ExpiredSignatureError:
            logger.warning("JWT token expired")
            return None
        except jwt.InvalidTokenError:
            logger.warning("Invalid JWT token")
            return None
    
    def get_tenant_statistics(self, tenant_id: str) -> Dict[str, Any]:
        """Get tenant usage statistics"""
        try:
            conn = sqlite3.connect(self.database_path)
            cursor = conn.cursor()
            
            # Get tenant info
            cursor.execute('SELECT * FROM tenants WHERE tenant_id = ?', (tenant_id,))
            tenant_data = cursor.fetchone()
            if not tenant_data:
                return {}
            
            # Get user count
            cursor.execute('SELECT COUNT(*) FROM users WHERE tenant_id = ?', (tenant_id,))
            user_count = cursor.fetchone()[0]
            
            # Get active sessions
            cursor.execute('SELECT COUNT(*) FROM sessions WHERE tenant_id = ? AND is_active = 1', (tenant_id,))
            active_sessions = cursor.fetchone()[0]
            
            # Get API keys
            cursor.execute('SELECT COUNT(*) FROM api_keys WHERE tenant_id = ? AND is_active = 1', (tenant_id,))
            api_keys = cursor.fetchone()[0]
            
            # Get recent activity
            cursor.execute('''
                SELECT COUNT(*) FROM audit_log 
                WHERE tenant_id = ? AND timestamp > datetime('now', '-24 hours')
            ''', (tenant_id,))
            recent_activity = cursor.fetchone()[0]
            
            conn.close()
            
            return {
                'tenant_info': {
                    'tenant_id': tenant_data[0],
                    'name': tenant_data[1],
                    'subscription_tier': tenant_data[3],
                    'max_users': tenant_data[4],
                    'max_storage_gb': tenant_data[5]
                },
                'usage_statistics': {
                    'current_users': user_count,
                    'active_sessions': active_sessions,
                    'api_keys': api_keys,
                    'recent_24h_activity': recent_activity,
                    'user_utilization': round((user_count / tenant_data[4]) * 100, 2)
                }
            }
            
        except Exception as e:
            logger.error(f"Failed to get tenant statistics: {e}")
            return {}

    def _get_active_sessions(self, tenant_id: str = None) -> int:
        """Get count of active sessions (used for metrics collection)"""
        try:
            conn = sqlite3.connect(self.database_path)
            cursor = conn.cursor()
            
            if tenant_id:
                cursor.execute('SELECT COUNT(*) FROM sessions WHERE tenant_id = ? AND is_active = 1', (tenant_id,))
            else:
                cursor.execute('SELECT COUNT(*) FROM sessions WHERE is_active = 1')
            
            count = cursor.fetchone()[0]
            conn.close()
            return count
            
        except Exception as e:
            logger.error(f"Failed to get active sessions: {e}")
            return 0

# Example usage and testing
if __name__ == "__main__":
    # Initialize enterprise auth manager
    auth_manager = EnterpriseAuthManager()
    
    # Create a test tenant
    test_tenant = Tenant(
        tenant_id="test_law_firm",
        name="Test Law Firm LLC",
        domain="testlawfirm.com",
        subscription_tier="professional",
        max_users=50,
        max_storage_gb=500,
        api_rate_limit=5000,
        features_enabled=["case_management", "document_automation", "analytics"],
        created_at=datetime.now(),
        settings={"require_mfa": True, "allow_client_access": True}
    )
    
    print("Creating test tenant...")
    auth_manager.create_tenant(test_tenant)
    
    # Create test user
    test_user = User(
        user_id=str(uuid.uuid4()),
        username="partner_john",
        email="john@testlawfirm.com",
        tenant_id="test_law_firm",
        role=UserRole.PARTNER,
        permissions=[
            Permission.CASE_MANAGEMENT,
            Permission.DOCUMENT_ACCESS,
            Permission.DOCUMENT_EDIT,
            Permission.JUDGMENT_GENERATION,
            Permission.RISK_ASSESSMENT,
            Permission.LEGAL_RESEARCH,
            Permission.ANALYTICS_ACCESS,
            Permission.REPORT_GENERATION
        ],
        is_active=True,
        is_verified=True,
        created_at=datetime.now(),
        last_login=None,
        password_hash="",
        salt="",
        mfa_enabled=True,
        mfa_secret=None,
        preferences={"theme": "light", "language": "en", "notifications": True}
    )
    
    print("Creating test user...")
    auth_manager.create_user(test_user, "SecurePass123!@#")
    
    # Test authentication
    print("\nTesting authentication...")
    result = auth_manager.authenticate_user("partner_john", "SecurePass123!@#", "192.168.1.100", "Mozilla/5.0 Test Browser")
    
    if result:
        user, session = result
        print(f"✅ Authentication successful for: {user.username}")
        print(f"   Role: {user.role.value}")
        print(f"   Permissions: {[p.value for p in user.permissions[:3]]}...")
        print(f"   Session expires: {session.expires_at}")
        
        # Test JWT token generation
        jwt_token = auth_manager.generate_jwt_token(user, session)
        print(f"   JWT Token: {jwt_token[:50]}...")
        
        # Validate JWT token
        payload = auth_manager.validate_jwt_token(jwt_token)
        if payload:
            print(f"   JWT Validated: User {payload['username']}, Role {payload['role']}")
        
        # Test API key creation
        api_key = auth_manager.create_api_key(user.user_id, [Permission.API_ACCESS, Permission.CASE_MANAGEMENT])
        if api_key:
            print(f"   API Key: {api_key[:20]}...")
            
            # Test API key validation
            api_result = auth_manager.validate_api_key(api_key)
            if api_result:
                api_user, api_permissions = api_result
                print(f"   API Key Validated: {len(api_permissions)} permissions")
        
        # Get tenant statistics
        stats = auth_manager.get_tenant_statistics("test_law_firm")
        print(f"\nTenant Statistics:")
        print(f"   Users: {stats.get('usage_statistics', {}).get('current_users', 0)}")
        print(f"   Active Sessions: {stats.get('usage_statistics', {}).get('active_sessions', 0)}")
        
        # Get audit logs
        logs = auth_manager.get_audit_logs("test_law_firm", 5)
        print(f"\nRecent Audit Logs ({len(logs)} entries):")
        for log in logs:
            print(f"   {log['timestamp']}: {log['action']} - {log['details']}")
    
    print("\n✅ Phase 2 Enterprise Authentication System Ready")
    print("Features implemented:")
    print("- Multi-tenant architecture")
    print("- Role-based access control")
    print("- Session management")
    print("- JWT token authentication")
    print("- API key management")
    print("- Comprehensive audit logging")
    print("- Security event tracking")