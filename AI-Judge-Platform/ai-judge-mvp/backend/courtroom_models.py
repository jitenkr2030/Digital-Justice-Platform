"""
Virtual Courtroom Models
Data structures for video conferencing and courtroom sessions
"""

from pydantic import BaseModel
from typing import Optional, List, Dict
from datetime import datetime
from enum import Enum


class SessionStatus(str, Enum):
    """Courtroom session status"""
    SCHEDULED = "scheduled"
    WAITING = "waiting"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    CANCELLED = "cancelled"


class ParticipantRole(str, Enum):
    """Participant role in courtroom"""
    JUDGE_AI = "judge_ai"
    CLAIMANT = "claimant"
    RESPONDENT = "respondent"
    OBSERVER = "observer"


class SessionCreate(BaseModel):
    """Create new courtroom session"""
    case_id: str
    scheduled_time: Optional[datetime] = None
    duration_minutes: int = 60
    title: Optional[str] = None
    description: Optional[str] = None


class SessionResponse(BaseModel):
    """Courtroom session details"""
    session_id: str
    case_id: str
    case_number: str
    room_url: str
    room_name: str
    status: SessionStatus
    scheduled_time: Optional[datetime]
    started_at: Optional[datetime]
    ended_at: Optional[datetime]
    duration_minutes: int
    title: str
    description: Optional[str]
    recording_url: Optional[str]
    transcript_id: Optional[str]
    created_at: datetime
    
    class Config:
        from_attributes = True


class ParticipantJoin(BaseModel):
    """Join courtroom session"""
    session_id: str
    user_id: str
    role: ParticipantRole
    display_name: str


class ParticipantToken(BaseModel):
    """Participant access token for video room"""
    token: str
    room_url: str
    room_name: str
    participant_id: str
    expires_at: datetime


class SessionControl(BaseModel):
    """Control session (start/stop/pause)"""
    session_id: str
    action: str  # start, stop, pause, resume


class ChatMessage(BaseModel):
    """Chat message in courtroom"""
    session_id: str
    user_id: str
    message: str
    timestamp: Optional[datetime] = None


class SessionRecording(BaseModel):
    """Recording details"""
    session_id: str
    recording_url: str
    duration_seconds: int
    file_size_bytes: int
    format: str = "mp4"


class SessionStats(BaseModel):
    """Session statistics"""
    total_sessions: int
    active_sessions: int
    completed_sessions: int
    total_participants: int
    total_duration_minutes: int
    average_session_duration: float


# Video Platform Configuration
class VideoPlatformConfig(BaseModel):
    """Video platform configuration"""
    platform: str = "daily.co"
    api_key: Optional[str] = None
    api_endpoint: str = "https://api.daily.co/v1"
    domain: Optional[str] = None
    simulation_mode: bool = True
    
    # Feature flags
    enable_recording: bool = True
    enable_screen_share: bool = True
    enable_chat: bool = True
    max_participants: int = 10
    
    # Quality settings
    video_quality: str = "high"  # low, medium, high
    audio_quality: str = "music"  # speech, music
    
    # Security
    enable_waiting_room: bool = True
    require_password: bool = False
    enable_knock: bool = True


class SessionParticipant(BaseModel):
    """Session participant details"""
    participant_id: str
    session_id: str
    user_id: str
    role: ParticipantRole
    display_name: str
    joined_at: datetime
    left_at: Optional[datetime]
    duration_seconds: Optional[int]
    is_active: bool


class CourtRoomState(BaseModel):
    """Current state of courtroom"""
    session_id: str
    status: SessionStatus
    participants: List[SessionParticipant]
    chat_enabled: bool
    recording_enabled: bool
    screen_sharing_enabled: bool
    current_speaker: Optional[str]
    started_at: Optional[datetime]
    elapsed_seconds: int
