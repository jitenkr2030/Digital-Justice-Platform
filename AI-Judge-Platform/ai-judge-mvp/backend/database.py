"""
Database Layer for AI Judge Platform
Handles all database operations with SQLite
"""

import sqlite3
from typing import Optional, List, Dict
from datetime import datetime
import uuid
import json


class Database:
    """Database manager with connection pooling"""
    
    def __init__(self, db_path: str = "ai_judge.db"):
        self.db_path = db_path
        self.init_db()
    
    def get_connection(self):
        """Get database connection with row factory"""
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        return conn
    
    def init_db(self):
        """Initialize database schema"""
        conn = self.get_connection()
        c = conn.cursor()
        
        # Users table
        c.execute('''CREATE TABLE IF NOT EXISTS users
                     (id TEXT PRIMARY KEY,
                      email TEXT UNIQUE NOT NULL,
                      password_hash TEXT NOT NULL,
                      full_name TEXT NOT NULL,
                      role TEXT NOT NULL DEFAULT 'user',
                      phone TEXT,
                      is_active INTEGER DEFAULT 1,
                      created_at TEXT NOT NULL,
                      updated_at TEXT NOT NULL)''')
        
        # Cases table (updated with user_id)
        c.execute('''CREATE TABLE IF NOT EXISTS cases
                     (id TEXT PRIMARY KEY,
                      case_number TEXT UNIQUE,
                      user_id TEXT NOT NULL,
                      category TEXT,
                      claimant_name TEXT,
                      claimant_email TEXT,
                      respondent_name TEXT,
                      respondent_email TEXT,
                      description TEXT,
                      dispute_amount REAL,
                      status TEXT,
                      created_at TEXT,
                      updated_at TEXT,
                      FOREIGN KEY(user_id) REFERENCES users(id))''')
        
        # Migration: Add user_id column if it doesn't exist (for existing databases)
        try:
            c.execute("SELECT user_id FROM cases LIMIT 1")
        except sqlite3.OperationalError:
            # Column doesn't exist, add it
            print("⚠️  Migrating database: Adding user_id column to cases table")
            c.execute("ALTER TABLE cases ADD COLUMN user_id TEXT")
        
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
        
        # Refresh tokens table
        c.execute('''CREATE TABLE IF NOT EXISTS refresh_tokens
                     (id TEXT PRIMARY KEY,
                      user_id TEXT NOT NULL,
                      token TEXT UNIQUE NOT NULL,
                      expires_at TEXT NOT NULL,
                      created_at TEXT NOT NULL,
                      FOREIGN KEY(user_id) REFERENCES users(id))''')
        
        # Payments table
        c.execute('''CREATE TABLE IF NOT EXISTS payments
                     (id TEXT PRIMARY KEY,
                      case_id TEXT NOT NULL,
                      user_id TEXT NOT NULL,
                      amount REAL NOT NULL,
                      currency TEXT NOT NULL DEFAULT 'USD',
                      gateway TEXT NOT NULL,
                      pricing_tier TEXT NOT NULL,
                      status TEXT NOT NULL DEFAULT 'pending',
                      transaction_id TEXT,
                      gateway_order_id TEXT,
                      payment_url TEXT,
                      escrow_released INTEGER DEFAULT 0,
                      escrow_release_to TEXT,
                      created_at TEXT NOT NULL,
                      updated_at TEXT NOT NULL,
                      completed_at TEXT,
                      FOREIGN KEY(case_id) REFERENCES cases(id),
                      FOREIGN KEY(user_id) REFERENCES users(id))''')
        
        # Payment transactions table (for history/audit)
        c.execute('''CREATE TABLE IF NOT EXISTS payment_transactions
                     (id TEXT PRIMARY KEY,
                      payment_id TEXT NOT NULL,
                      action TEXT NOT NULL,
                      amount REAL NOT NULL,
                      status TEXT NOT NULL,
                      details TEXT,
                      created_at TEXT NOT NULL,
                      FOREIGN KEY(payment_id) REFERENCES payments(id))''')
        
        # Escrow table
        c.execute('''CREATE TABLE IF NOT EXISTS escrow
                     (id TEXT PRIMARY KEY,
                      payment_id TEXT UNIQUE NOT NULL,
                      case_id TEXT NOT NULL,
                      amount REAL NOT NULL,
                      status TEXT NOT NULL DEFAULT 'held',
                      released_to TEXT,
                      released_amount REAL,
                      release_reason TEXT,
                      created_at TEXT NOT NULL,
                      released_at TEXT,
                      FOREIGN KEY(payment_id) REFERENCES payments(id),
                      FOREIGN KEY(case_id) REFERENCES cases(id))''')
        
        # Virtual Courtroom Sessions table
        c.execute('''CREATE TABLE IF NOT EXISTS courtroom_sessions
                     (id TEXT PRIMARY KEY,
                      case_id TEXT NOT NULL,
                      room_name TEXT UNIQUE NOT NULL,
                      room_url TEXT NOT NULL,
                      status TEXT NOT NULL DEFAULT 'scheduled',
                      title TEXT NOT NULL,
                      description TEXT,
                      scheduled_time TEXT,
                      started_at TEXT,
                      ended_at TEXT,
                      duration_minutes INTEGER NOT NULL,
                      recording_url TEXT,
                      transcript_id TEXT,
                      created_at TEXT NOT NULL,
                      updated_at TEXT NOT NULL,
                      FOREIGN KEY(case_id) REFERENCES cases(id))''')
        
        # Session Participants table
        c.execute('''CREATE TABLE IF NOT EXISTS session_participants
                     (id TEXT PRIMARY KEY,
                      session_id TEXT NOT NULL,
                      user_id TEXT NOT NULL,
                      role TEXT NOT NULL,
                      display_name TEXT NOT NULL,
                      joined_at TEXT NOT NULL,
                      left_at TEXT,
                      duration_seconds INTEGER,
                      is_active INTEGER DEFAULT 1,
                      FOREIGN KEY(session_id) REFERENCES courtroom_sessions(id),
                      FOREIGN KEY(user_id) REFERENCES users(id))''')
        
        # Session Chat Messages table
        c.execute('''CREATE TABLE IF NOT EXISTS session_chat
                     (id TEXT PRIMARY KEY,
                      session_id TEXT NOT NULL,
                      user_id TEXT NOT NULL,
                      message TEXT NOT NULL,
                      timestamp TEXT NOT NULL,
                      FOREIGN KEY(session_id) REFERENCES courtroom_sessions(id),
                      FOREIGN KEY(user_id) REFERENCES users(id))''')
        
        # Voice AI Sessions table
        c.execute('''CREATE TABLE IF NOT EXISTS voice_sessions
                     (id TEXT PRIMARY KEY,
                      user_id TEXT NOT NULL,
                      case_id TEXT,
                      mode TEXT NOT NULL,
                      status TEXT NOT NULL DEFAULT 'active',
                      language TEXT NOT NULL DEFAULT 'en',
                      voice_model TEXT NOT NULL,
                      started_at TEXT NOT NULL,
                      ended_at TEXT,
                      duration_seconds INTEGER DEFAULT 0,
                      message_count INTEGER DEFAULT 0,
                      transcript_id TEXT,
                      created_at TEXT NOT NULL,
                      FOREIGN KEY(user_id) REFERENCES users(id),
                      FOREIGN KEY(case_id) REFERENCES cases(id))''')
        
        # Voice Messages table
        c.execute('''CREATE TABLE IF NOT EXISTS voice_messages
                     (id TEXT PRIMARY KEY,
                      session_id TEXT NOT NULL,
                      role TEXT NOT NULL,
                      text TEXT NOT NULL,
                      audio_url TEXT,
                      confidence REAL,
                      timestamp TEXT NOT NULL,
                      FOREIGN KEY(session_id) REFERENCES voice_sessions(id))''')
        
        # Voice Session Transcripts table
        c.execute('''CREATE TABLE IF NOT EXISTS voice_transcripts
                     (id TEXT PRIMARY KEY,
                      session_id TEXT UNIQUE NOT NULL,
                      summary TEXT,
                      key_points TEXT,
                      legal_issues TEXT,
                      total_duration INTEGER,
                      created_at TEXT NOT NULL,
                      FOREIGN KEY(session_id) REFERENCES voice_sessions(id))''')
        
        # Create indexes for better performance
        c.execute('CREATE INDEX IF NOT EXISTS idx_users_email ON users(email)')
        c.execute('CREATE INDEX IF NOT EXISTS idx_cases_user_id ON cases(user_id)')
        c.execute('CREATE INDEX IF NOT EXISTS idx_cases_status ON cases(status)')
        c.execute('CREATE INDEX IF NOT EXISTS idx_evidence_case_id ON evidence(case_id)')
        c.execute('CREATE INDEX IF NOT EXISTS idx_payments_case_id ON payments(case_id)')
        c.execute('CREATE INDEX IF NOT EXISTS idx_payments_user_id ON payments(user_id)')
        c.execute('CREATE INDEX IF NOT EXISTS idx_payments_status ON payments(status)')
        c.execute('CREATE INDEX IF NOT EXISTS idx_escrow_payment_id ON escrow(payment_id)')
        c.execute('CREATE INDEX IF NOT EXISTS idx_courtroom_sessions_case_id ON courtroom_sessions(case_id)')
        c.execute('CREATE INDEX IF NOT EXISTS idx_courtroom_sessions_status ON courtroom_sessions(status)')
        c.execute('CREATE INDEX IF NOT EXISTS idx_session_participants_session_id ON session_participants(session_id)')
        c.execute('CREATE INDEX IF NOT EXISTS idx_voice_sessions_user_id ON voice_sessions(user_id)')
        c.execute('CREATE INDEX IF NOT EXISTS idx_voice_sessions_case_id ON voice_sessions(case_id)')
        c.execute('CREATE INDEX IF NOT EXISTS idx_voice_messages_session_id ON voice_messages(session_id)')
        
        conn.commit()
        conn.close()
    
    # ===== User Operations =====
    
    def create_user(self, email: str, password_hash: str, full_name: str, 
                   role: str = "user", phone: Optional[str] = None) -> Dict:
        """Create a new user"""
        conn = self.get_connection()
        user_id = str(uuid.uuid4())
        now = datetime.utcnow().isoformat()
        
        try:
            conn.execute('''INSERT INTO users 
                           (id, email, password_hash, full_name, role, phone, created_at, updated_at)
                           VALUES (?, ?, ?, ?, ?, ?, ?, ?)''',
                        (user_id, email, password_hash, full_name, role, phone, now, now))
            conn.commit()
            
            user = conn.execute('SELECT * FROM users WHERE id = ?', (user_id,)).fetchone()
            return dict(user)
        except sqlite3.IntegrityError:
            raise ValueError("Email already registered")
        finally:
            conn.close()
    
    def get_user_by_email(self, email: str) -> Optional[Dict]:
        """Get user by email"""
        conn = self.get_connection()
        user = conn.execute('SELECT * FROM users WHERE email = ?', (email,)).fetchone()
        conn.close()
        return dict(user) if user else None
    
    def get_user_by_id(self, user_id: str) -> Optional[Dict]:
        """Get user by ID"""
        conn = self.get_connection()
        user = conn.execute('SELECT * FROM users WHERE id = ?', (user_id,)).fetchone()
        conn.close()
        return dict(user) if user else None
    
    def update_user(self, user_id: str, **kwargs) -> Dict:
        """Update user profile"""
        conn = self.get_connection()
        
        # Build dynamic update query
        allowed_fields = ['full_name', 'phone', 'password_hash']
        updates = {k: v for k, v in kwargs.items() if k in allowed_fields and v is not None}
        
        if not updates:
            user = self.get_user_by_id(user_id)
            return user
        
        updates['updated_at'] = datetime.utcnow().isoformat()
        
        set_clause = ', '.join([f"{k} = ?" for k in updates.keys()])
        values = list(updates.values()) + [user_id]
        
        conn.execute(f'UPDATE users SET {set_clause} WHERE id = ?', values)
        conn.commit()
        
        user = conn.execute('SELECT * FROM users WHERE id = ?', (user_id,)).fetchone()
        conn.close()
        return dict(user)
    
    def deactivate_user(self, user_id: str):
        """Deactivate user account"""
        conn = self.get_connection()
        conn.execute('UPDATE users SET is_active = 0, updated_at = ? WHERE id = ?',
                    (datetime.utcnow().isoformat(), user_id))
        conn.commit()
        conn.close()
    
    # ===== Token Operations =====
    
    def save_refresh_token(self, user_id: str, token: str, expires_at: datetime):
        """Save refresh token"""
        conn = self.get_connection()
        token_id = str(uuid.uuid4())
        
        conn.execute('''INSERT INTO refresh_tokens 
                       (id, user_id, token, expires_at, created_at)
                       VALUES (?, ?, ?, ?, ?)''',
                    (token_id, user_id, token, expires_at.isoformat(), 
                     datetime.utcnow().isoformat()))
        conn.commit()
        conn.close()
    
    def verify_refresh_token(self, token: str) -> Optional[Dict]:
        """Verify and get refresh token"""
        conn = self.get_connection()
        token_data = conn.execute('''SELECT * FROM refresh_tokens 
                                    WHERE token = ? AND expires_at > ?''',
                                 (token, datetime.utcnow().isoformat())).fetchone()
        conn.close()
        return dict(token_data) if token_data else None
    
    def delete_refresh_token(self, token: str):
        """Delete refresh token (logout)"""
        conn = self.get_connection()
        conn.execute('DELETE FROM refresh_tokens WHERE token = ?', (token,))
        conn.commit()
        conn.close()
    
    def delete_user_tokens(self, user_id: str):
        """Delete all user's refresh tokens"""
        conn = self.get_connection()
        conn.execute('DELETE FROM refresh_tokens WHERE user_id = ?', (user_id,))
        conn.commit()
        conn.close()
    
    # ===== Case Operations (Updated for Multi-User) =====
    
    def create_case(self, user_id: str, case_number: str, category: str,
                   claimant_name: str, claimant_email: str,
                   respondent_name: str, respondent_email: str,
                   description: str, dispute_amount: float) -> Dict:
        """Create a new case"""
        conn = self.get_connection()
        case_id = str(uuid.uuid4())
        now = datetime.utcnow().isoformat()
        
        conn.execute('''INSERT INTO cases 
                       (id, case_number, user_id, category, claimant_name, claimant_email,
                        respondent_name, respondent_email, description, dispute_amount,
                        status, created_at, updated_at)
                       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)''',
                    (case_id, case_number, user_id, category, claimant_name, claimant_email,
                     respondent_name, respondent_email, description, dispute_amount,
                     "Pending", now, now))
        conn.commit()
        
        case = conn.execute('SELECT * FROM cases WHERE id = ?', (case_id,)).fetchone()
        conn.close()
        return dict(case)
    
    def get_user_cases(self, user_id: str, status: Optional[str] = None) -> List[Dict]:
        """Get all cases for a user"""
        conn = self.get_connection()
        
        if status:
            cases = conn.execute('''SELECT * FROM cases 
                                   WHERE user_id = ? AND status = ? 
                                   ORDER BY created_at DESC''',
                                (user_id, status)).fetchall()
        else:
            cases = conn.execute('''SELECT * FROM cases 
                                   WHERE user_id = ? 
                                   ORDER BY created_at DESC''',
                                (user_id,)).fetchall()
        
        conn.close()
        return [dict(case) for case in cases]
    
    def get_all_cases(self, status: Optional[str] = None, limit: int = 100) -> List[Dict]:
        """Get all cases (admin/judge view)"""
        conn = self.get_connection()
        
        if status:
            cases = conn.execute('''SELECT * FROM cases 
                                   WHERE status = ? 
                                   ORDER BY created_at DESC 
                                   LIMIT ?''',
                                (status, limit)).fetchall()
        else:
            cases = conn.execute('''SELECT * FROM cases 
                                   ORDER BY created_at DESC 
                                   LIMIT ?''',
                                (limit,)).fetchall()
        
        conn.close()
        return [dict(case) for case in cases]
    
    def get_case_by_id(self, case_id: str) -> Optional[Dict]:
        """Get case by ID"""
        conn = self.get_connection()
        case = conn.execute('SELECT * FROM cases WHERE id = ?', (case_id,)).fetchone()
        conn.close()
        return dict(case) if case else None
    
    def verify_case_ownership(self, case_id: str, user_id: str) -> bool:
        """Verify user owns the case"""
        conn = self.get_connection()
        case = conn.execute('SELECT user_id FROM cases WHERE id = ?', (case_id,)).fetchone()
        conn.close()
        return case and case['user_id'] == user_id
    
    def update_case_status(self, case_id: str, status: str):
        """Update case status"""
        conn = self.get_connection()
        conn.execute('UPDATE cases SET status = ?, updated_at = ? WHERE id = ?',
                    (status, datetime.utcnow().isoformat(), case_id))
        conn.commit()
        conn.close()
    
    # ===== Payment Operations =====
    
    def create_payment(self, case_id: str, user_id: str, amount: float, currency: str,
                      gateway: str, pricing_tier: str, gateway_order_id: Optional[str] = None,
                      payment_url: Optional[str] = None) -> Dict:
        """Create a new payment"""
        conn = self.get_connection()
        payment_id = str(uuid.uuid4())
        now = datetime.utcnow().isoformat()
        
        conn.execute('''INSERT INTO payments 
                       (id, case_id, user_id, amount, currency, gateway, pricing_tier,
                        status, gateway_order_id, payment_url, created_at, updated_at)
                       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)''',
                    (payment_id, case_id, user_id, amount, currency, gateway, pricing_tier,
                     "pending", gateway_order_id, payment_url, now, now))
        
        # Create initial transaction record
        trans_id = str(uuid.uuid4())
        conn.execute('''INSERT INTO payment_transactions
                       (id, payment_id, action, amount, status, details, created_at)
                       VALUES (?, ?, ?, ?, ?, ?, ?)''',
                    (trans_id, payment_id, "created", amount, "pending",
                     json.dumps({"gateway": gateway, "tier": pricing_tier}), now))
        
        conn.commit()
        
        payment = conn.execute('SELECT * FROM payments WHERE id = ?', (payment_id,)).fetchone()
        conn.close()
        return dict(payment)
    
    def update_payment_status(self, payment_id: str, status: str, transaction_id: Optional[str] = None):
        """Update payment status"""
        conn = self.get_connection()
        now = datetime.utcnow().isoformat()
        
        update_fields = ['status = ?', 'updated_at = ?']
        update_values = [status, now]
        
        if transaction_id:
            update_fields.append('transaction_id = ?')
            update_values.append(transaction_id)
        
        if status == "completed":
            update_fields.append('completed_at = ?')
            update_values.append(now)
        
        update_values.append(payment_id)
        
        conn.execute(f'UPDATE payments SET {", ".join(update_fields)} WHERE id = ?', update_values)
        
        # Create transaction record
        trans_id = str(uuid.uuid4())
        payment = conn.execute('SELECT amount FROM payments WHERE id = ?', (payment_id,)).fetchone()
        
        conn.execute('''INSERT INTO payment_transactions
                       (id, payment_id, action, amount, status, details, created_at)
                       VALUES (?, ?, ?, ?, ?, ?, ?)''',
                    (trans_id, payment_id, f"status_changed_to_{status}", 
                     payment['amount'], status, json.dumps({"transaction_id": transaction_id}), now))
        
        conn.commit()
        conn.close()
    
    def get_payment_by_id(self, payment_id: str) -> Optional[Dict]:
        """Get payment by ID"""
        conn = self.get_connection()
        payment = conn.execute('SELECT * FROM payments WHERE id = ?', (payment_id,)).fetchone()
        conn.close()
        return dict(payment) if payment else None
    
    def get_payment_by_case(self, case_id: str) -> Optional[Dict]:
        """Get payment for a case"""
        conn = self.get_connection()
        payment = conn.execute('SELECT * FROM payments WHERE case_id = ? ORDER BY created_at DESC LIMIT 1',
                              (case_id,)).fetchone()
        conn.close()
        return dict(payment) if payment else None
    
    def get_user_payments(self, user_id: str) -> List[Dict]:
        """Get all payments for a user"""
        conn = self.get_connection()
        payments = conn.execute('''SELECT * FROM payments 
                                  WHERE user_id = ? 
                                  ORDER BY created_at DESC''',
                               (user_id,)).fetchall()
        conn.close()
        return [dict(p) for p in payments]
    
    def create_escrow(self, payment_id: str, case_id: str, amount: float) -> Dict:
        """Create escrow for payment"""
        conn = self.get_connection()
        escrow_id = str(uuid.uuid4())
        now = datetime.utcnow().isoformat()
        
        conn.execute('''INSERT INTO escrow
                       (id, payment_id, case_id, amount, status, created_at)
                       VALUES (?, ?, ?, ?, ?, ?)''',
                    (escrow_id, payment_id, case_id, amount, "held", now))
        
        # Update payment
        conn.execute('UPDATE payments SET status = ? WHERE id = ?', ("escrowed", payment_id))
        
        # Create transaction record
        trans_id = str(uuid.uuid4())
        conn.execute('''INSERT INTO payment_transactions
                       (id, payment_id, action, amount, status, details, created_at)
                       VALUES (?, ?, ?, ?, ?, ?, ?)''',
                    (trans_id, payment_id, "escrowed", amount, "escrowed",
                     json.dumps({"escrow_id": escrow_id}), now))
        
        conn.commit()
        
        escrow = conn.execute('SELECT * FROM escrow WHERE id = ?', (escrow_id,)).fetchone()
        conn.close()
        return dict(escrow)
    
    def release_escrow(self, payment_id: str, release_to: str, amount: float, reason: str) -> Dict:
        """Release escrow funds"""
        conn = self.get_connection()
        now = datetime.utcnow().isoformat()
        
        # Update escrow
        conn.execute('''UPDATE escrow 
                       SET status = ?, released_to = ?, released_amount = ?, 
                           release_reason = ?, released_at = ?
                       WHERE payment_id = ?''',
                    ("released", release_to, amount, reason, now, payment_id))
        
        # Update payment
        conn.execute('''UPDATE payments 
                       SET escrow_released = 1, escrow_release_to = ?, status = ?
                       WHERE id = ?''',
                    (release_to, "released", payment_id))
        
        # Create transaction record
        trans_id = str(uuid.uuid4())
        conn.execute('''INSERT INTO payment_transactions
                       (id, payment_id, action, amount, status, details, created_at)
                       VALUES (?, ?, ?, ?, ?, ?, ?)''',
                    (trans_id, payment_id, "escrow_released", amount, "released",
                     json.dumps({"released_to": release_to, "reason": reason}), now))
        
        conn.commit()
        
        escrow = conn.execute('SELECT * FROM escrow WHERE payment_id = ?', (payment_id,)).fetchone()
        conn.close()
        return dict(escrow)
    
    def get_payment_transactions(self, payment_id: str) -> List[Dict]:
        """Get transaction history for a payment"""
        conn = self.get_connection()
        transactions = conn.execute('''SELECT * FROM payment_transactions 
                                      WHERE payment_id = ? 
                                      ORDER BY created_at DESC''',
                                   (payment_id,)).fetchall()
        conn.close()
        return [dict(t) for t in transactions]
    
    # ===== Virtual Courtroom Operations =====
    
    def create_courtroom_session(self, case_id: str, room_name: str, room_url: str,
                                  title: str, description: Optional[str],
                                  scheduled_time: Optional[str], duration_minutes: int) -> Dict:
        """Create a virtual courtroom session"""
        conn = self.get_connection()
        session_id = str(uuid.uuid4())
        now = datetime.utcnow().isoformat()
        
        conn.execute('''INSERT INTO courtroom_sessions
                       (id, case_id, room_name, room_url, status, title, description,
                        scheduled_time, duration_minutes, created_at, updated_at)
                       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)''',
                    (session_id, case_id, room_name, room_url, "scheduled", title,
                     description, scheduled_time, duration_minutes, now, now))
        conn.commit()
        
        session = conn.execute('SELECT * FROM courtroom_sessions WHERE id = ?', (session_id,)).fetchone()
        conn.close()
        return dict(session)
    
    def update_session_status(self, session_id: str, status: str, **kwargs):
        """Update courtroom session status"""
        conn = self.get_connection()
        now = datetime.utcnow().isoformat()
        
        update_fields = ['status = ?', 'updated_at = ?']
        update_values = [status, now]
        
        # Handle optional fields
        if status == "in_progress" and 'started_at' not in kwargs:
            update_fields.append('started_at = ?')
            update_values.append(now)
        elif status in ["completed", "cancelled"] and 'ended_at' not in kwargs:
            update_fields.append('ended_at = ?')
            update_values.append(now)
        
        for key in ['started_at', 'ended_at', 'recording_url', 'transcript_id']:
            if key in kwargs:
                update_fields.append(f'{key} = ?')
                update_values.append(kwargs[key])
        
        update_values.append(session_id)
        
        conn.execute(f'UPDATE courtroom_sessions SET {", ".join(update_fields)} WHERE id = ?',
                    update_values)
        conn.commit()
        conn.close()
    
    def get_courtroom_session(self, session_id: str) -> Optional[Dict]:
        """Get courtroom session by ID"""
        conn = self.get_connection()
        session = conn.execute('SELECT * FROM courtroom_sessions WHERE id = ?',
                              (session_id,)).fetchone()
        conn.close()
        return dict(session) if session else None
    
    def get_case_sessions(self, case_id: str) -> List[Dict]:
        """Get all sessions for a case"""
        conn = self.get_connection()
        sessions = conn.execute('''SELECT * FROM courtroom_sessions 
                                  WHERE case_id = ? 
                                  ORDER BY created_at DESC''',
                               (case_id,)).fetchall()
        conn.close()
        return [dict(s) for s in sessions]
    
    def add_session_participant(self, session_id: str, user_id: str, role: str,
                               display_name: str) -> Dict:
        """Add participant to session"""
        conn = self.get_connection()
        participant_id = str(uuid.uuid4())
        now = datetime.utcnow().isoformat()
        
        conn.execute('''INSERT INTO session_participants
                       (id, session_id, user_id, role, display_name, joined_at, is_active)
                       VALUES (?, ?, ?, ?, ?, ?, ?)''',
                    (participant_id, session_id, user_id, role, display_name, now, 1))
        conn.commit()
        
        participant = conn.execute('SELECT * FROM session_participants WHERE id = ?',
                                  (participant_id,)).fetchone()
        conn.close()
        return dict(participant)
    
    def update_participant_status(self, participant_id: str, is_active: bool, left_at: Optional[str] = None):
        """Update participant status"""
        conn = self.get_connection()
        
        if not is_active and not left_at:
            left_at = datetime.utcnow().isoformat()
        
        # Calculate duration if leaving
        duration_seconds = None
        if not is_active and left_at:
            participant = conn.execute('SELECT joined_at FROM session_participants WHERE id = ?',
                                      (participant_id,)).fetchone()
            if participant:
                joined = datetime.fromisoformat(participant['joined_at'])
                left = datetime.fromisoformat(left_at)
                duration_seconds = int((left - joined).total_seconds())
        
        conn.execute('''UPDATE session_participants 
                       SET is_active = ?, left_at = ?, duration_seconds = ?
                       WHERE id = ?''',
                    (1 if is_active else 0, left_at, duration_seconds, participant_id))
        conn.commit()
        conn.close()
    
    def get_session_participants(self, session_id: str) -> List[Dict]:
        """Get all participants in a session"""
        conn = self.get_connection()
        participants = conn.execute('''SELECT * FROM session_participants 
                                      WHERE session_id = ? 
                                      ORDER BY joined_at''',
                                   (session_id,)).fetchall()
        conn.close()
        return [dict(p) for p in participants]
    
    def add_chat_message(self, session_id: str, user_id: str, message: str) -> Dict:
        """Add chat message to session"""
        conn = self.get_connection()
        msg_id = str(uuid.uuid4())
        now = datetime.utcnow().isoformat()
        
        conn.execute('''INSERT INTO session_chat
                       (id, session_id, user_id, message, timestamp)
                       VALUES (?, ?, ?, ?, ?)''',
                    (msg_id, session_id, user_id, message, now))
        conn.commit()
        
        chat = conn.execute('SELECT * FROM session_chat WHERE id = ?', (msg_id,)).fetchone()
        conn.close()
        return dict(chat)
    
    def get_session_chat(self, session_id: str) -> List[Dict]:
        """Get all chat messages for a session"""
        conn = self.get_connection()
        messages = conn.execute('''SELECT * FROM session_chat 
                                  WHERE session_id = ? 
                                  ORDER BY timestamp''',
                               (session_id,)).fetchall()
        conn.close()
        return [dict(m) for m in messages]
    
    # ===== Voice AI Operations =====
    
    def create_voice_session(self, user_id: str, case_id: Optional[str], mode: str,
                            language: str, voice_model: str) -> Dict:
        """Create voice AI session"""
        conn = self.get_connection()
        session_id = str(uuid.uuid4())
        now = datetime.utcnow().isoformat()
        
        conn.execute('''INSERT INTO voice_sessions
                       (id, user_id, case_id, mode, status, language, voice_model,
                        started_at, created_at)
                       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)''',
                    (session_id, user_id, case_id, mode, "active", language,
                     voice_model, now, now))
        conn.commit()
        
        session = conn.execute('SELECT * FROM voice_sessions WHERE id = ?',
                              (session_id,)).fetchone()
        conn.close()
        return dict(session)
    
    def update_voice_session(self, session_id: str, status: Optional[str] = None,
                            duration_seconds: Optional[int] = None,
                            message_count: Optional[int] = None):
        """Update voice session"""
        conn = self.get_connection()
        now = datetime.utcnow().isoformat()
        
        update_fields = []
        update_values = []
        
        if status:
            update_fields.append('status = ?')
            update_values.append(status)
            if status in ["completed", "paused"]:
                update_fields.append('ended_at = ?')
                update_values.append(now)
        
        if duration_seconds is not None:
            update_fields.append('duration_seconds = ?')
            update_values.append(duration_seconds)
        
        if message_count is not None:
            update_fields.append('message_count = ?')
            update_values.append(message_count)
        
        if update_fields:
            update_values.append(session_id)
            conn.execute(f'UPDATE voice_sessions SET {", ".join(update_fields)} WHERE id = ?',
                        update_values)
            conn.commit()
        
        conn.close()
    
    def get_voice_session(self, session_id: str) -> Optional[Dict]:
        """Get voice session by ID"""
        conn = self.get_connection()
        session = conn.execute('SELECT * FROM voice_sessions WHERE id = ?',
                              (session_id,)).fetchone()
        conn.close()
        return dict(session) if session else None
    
    def get_user_voice_sessions(self, user_id: str, case_id: Optional[str] = None) -> List[Dict]:
        """Get voice sessions for user"""
        conn = self.get_connection()
        
        if case_id:
            sessions = conn.execute('''SELECT * FROM voice_sessions 
                                      WHERE user_id = ? AND case_id = ?
                                      ORDER BY started_at DESC''',
                                   (user_id, case_id)).fetchall()
        else:
            sessions = conn.execute('''SELECT * FROM voice_sessions 
                                      WHERE user_id = ? 
                                      ORDER BY started_at DESC''',
                                   (user_id,)).fetchall()
        
        conn.close()
        return [dict(s) for s in sessions]
    
    def add_voice_message(self, session_id: str, role: str, text: str,
                         audio_url: Optional[str] = None, confidence: Optional[float] = None) -> Dict:
        """Add message to voice session"""
        conn = self.get_connection()
        msg_id = str(uuid.uuid4())
        now = datetime.utcnow().isoformat()
        
        conn.execute('''INSERT INTO voice_messages
                       (id, session_id, role, text, audio_url, confidence, timestamp)
                       VALUES (?, ?, ?, ?, ?, ?, ?)''',
                    (msg_id, session_id, role, text, audio_url, confidence, now))
        conn.commit()
        
        # Update message count
        current_count = conn.execute('SELECT message_count FROM voice_sessions WHERE id = ?',
                                    (session_id,)).fetchone()
        new_count = (current_count['message_count'] or 0) + 1
        conn.execute('UPDATE voice_sessions SET message_count = ? WHERE id = ?',
                    (new_count, session_id))
        conn.commit()
        
        message = conn.execute('SELECT * FROM voice_messages WHERE id = ?', (msg_id,)).fetchone()
        conn.close()
        return dict(message)
    
    def get_voice_messages(self, session_id: str) -> List[Dict]:
        """Get all messages for a voice session"""
        conn = self.get_connection()
        messages = conn.execute('''SELECT * FROM voice_messages 
                                  WHERE session_id = ? 
                                  ORDER BY timestamp''',
                               (session_id,)).fetchall()
        conn.close()
        return [dict(m) for m in messages]
    
    def create_voice_transcript(self, session_id: str, summary: str,
                               key_points: List[str], legal_issues: List[str],
                               total_duration: int) -> Dict:
        """Create transcript for voice session"""
        conn = self.get_connection()
        transcript_id = str(uuid.uuid4())
        now = datetime.utcnow().isoformat()
        
        conn.execute('''INSERT INTO voice_transcripts
                       (id, session_id, summary, key_points, legal_issues,
                        total_duration, created_at)
                       VALUES (?, ?, ?, ?, ?, ?, ?)''',
                    (transcript_id, session_id, summary,
                     json.dumps(key_points), json.dumps(legal_issues),
                     total_duration, now))
        
        # Update voice session with transcript ID
        conn.execute('UPDATE voice_sessions SET transcript_id = ? WHERE id = ?',
                    (transcript_id, session_id))
        
        conn.commit()
        
        transcript = conn.execute('SELECT * FROM voice_transcripts WHERE id = ?',
                                 (transcript_id,)).fetchone()
        conn.close()
        return dict(transcript)
    
    def get_voice_transcript(self, session_id: str) -> Optional[Dict]:
        """Get transcript for voice session"""
        conn = self.get_connection()
        transcript = conn.execute('SELECT * FROM voice_transcripts WHERE session_id = ?',
                                 (session_id,)).fetchone()
        conn.close()
        return dict(transcript) if transcript else None
    
    # ===== Statistics =====
    
    def get_statistics(self) -> Dict:
        """Get platform statistics"""
        conn = self.get_connection()
        
        stats = {
            "total_cases": conn.execute('SELECT COUNT(*) as count FROM cases').fetchone()['count'],
            "pending": conn.execute('SELECT COUNT(*) as count FROM cases WHERE status = "Pending"').fetchone()['count'],
            "under_analysis": conn.execute('SELECT COUNT(*) as count FROM cases WHERE status = "Under Analysis"').fetchone()['count'],
            "resolved": conn.execute('SELECT COUNT(*) as count FROM cases WHERE status = "Judgment Issued"').fetchone()['count'],
            "total_users": conn.execute('SELECT COUNT(*) as count FROM users WHERE is_active = 1').fetchone()['count'],
            "courtroom_sessions": conn.execute('SELECT COUNT(*) as count FROM courtroom_sessions').fetchone()['count'],
            "active_sessions": conn.execute('SELECT COUNT(*) as count FROM courtroom_sessions WHERE status = "in_progress"').fetchone()['count'],
            "voice_sessions": conn.execute('SELECT COUNT(*) as count FROM voice_sessions').fetchone()['count'],
            "categories": [dict(c) for c in conn.execute('''SELECT category, COUNT(*) as count 
                                                            FROM cases GROUP BY category''').fetchall()]
        }
        
        conn.close()
        return stats


# Global database instance
db = Database()
