"""
Virtual Courtroom Service
Handles video conferencing and courtroom session management
"""

import uuid
from datetime import datetime, timedelta
from typing import Optional, List, Dict
import requests
import json

from courtroom_models import (
    SessionCreate, SessionResponse, SessionStatus,
    ParticipantRole, ParticipantJoin, ParticipantToken,
    SessionControl, VideoPlatformConfig, SessionParticipant,
    CourtRoomState, SessionRecording
)


class VirtualCourtRoomService:
    """
    Virtual Courtroom Service with Daily.co Integration
    Supports simulation mode for testing without API keys
    """
    
    def __init__(self, config: Optional[VideoPlatformConfig] = None):
        self.config = config or VideoPlatformConfig()
        self.simulation_mode = self.config.simulation_mode
        
        # API configuration for Daily.co
        if not self.simulation_mode and self.config.api_key:
            self.headers = {
                "Authorization": f"Bearer {self.config.api_key}",
                "Content-Type": "application/json"
            }
        else:
            self.headers = {}
            self.simulation_mode = True
    
    def create_session(self, case_id: str, case_number: str, 
                      session_create: SessionCreate) -> SessionResponse:
        """Create a new virtual courtroom session"""
        session_id = str(uuid.uuid4())
        room_name = f"courtroom-{case_number}-{session_id[:8]}"
        
        if self.simulation_mode:
            # Simulation mode - create mock session
            room_url = f"https://ai-judge.daily.co/{room_name}"
            
            return SessionResponse(
                session_id=session_id,
                case_id=case_id,
                case_number=case_number,
                room_url=room_url,
                room_name=room_name,
                status=SessionStatus.SCHEDULED,
                scheduled_time=session_create.scheduled_time,
                started_at=None,
                ended_at=None,
                duration_minutes=session_create.duration_minutes,
                title=session_create.title or f"Hearing for Case {case_number}",
                description=session_create.description,
                recording_url=None,
                transcript_id=None,
                created_at=datetime.now()
            )
        
        # Real Daily.co API integration
        try:
            room_config = {
                "name": room_name,
                "privacy": "private",
                "properties": {
                    "enable_chat": self.config.enable_chat,
                    "enable_screenshare": self.config.enable_screen_share,
                    "enable_recording": "cloud" if self.config.enable_recording else "off",
                    "enable_knocking": self.config.enable_knock,
                    "max_participants": self.config.max_participants,
                    "exp": int((datetime.now() + timedelta(hours=2)).timestamp())
                }
            }
            
            response = requests.post(
                f"{self.config.api_endpoint}/rooms",
                headers=self.headers,
                json=room_config
            )
            
            if response.status_code == 200:
                room_data = response.json()
                
                return SessionResponse(
                    session_id=session_id,
                    case_id=case_id,
                    case_number=case_number,
                    room_url=room_data.get("url"),
                    room_name=room_data.get("name"),
                    status=SessionStatus.SCHEDULED,
                    scheduled_time=session_create.scheduled_time,
                    started_at=None,
                    ended_at=None,
                    duration_minutes=session_create.duration_minutes,
                    title=session_create.title or f"Hearing for Case {case_number}",
                    description=session_create.description,
                    recording_url=None,
                    transcript_id=None,
                    created_at=datetime.now()
                )
            else:
                raise Exception(f"Failed to create room: {response.text}")
                
        except Exception as e:
            # Fallback to simulation mode on error
            print(f"Daily.co API error: {e}. Using simulation mode.")
            self.simulation_mode = True
            return self.create_session(case_id, case_number, session_create)
    
    def generate_participant_token(self, session_id: str, room_name: str,
                                   participant: ParticipantJoin) -> ParticipantToken:
        """Generate access token for participant"""
        participant_id = str(uuid.uuid4())
        
        if self.simulation_mode:
            # Simulation token
            token = f"sim_token_{participant_id}_{session_id[:8]}"
            
            return ParticipantToken(
                token=token,
                room_url=f"https://ai-judge.daily.co/{room_name}",
                room_name=room_name,
                participant_id=participant_id,
                expires_at=datetime.now() + timedelta(hours=2)
            )
        
        # Real Daily.co meeting token
        try:
            token_config = {
                "properties": {
                    "room_name": room_name,
                    "user_name": participant.display_name,
                    "is_owner": participant.role == ParticipantRole.JUDGE_AI,
                    "enable_recording": participant.role == ParticipantRole.JUDGE_AI,
                    "start_audio_off": False,
                    "start_video_off": False,
                    "exp": int((datetime.now() + timedelta(hours=2)).timestamp())
                }
            }
            
            response = requests.post(
                f"{self.config.api_endpoint}/meeting-tokens",
                headers=self.headers,
                json=token_config
            )
            
            if response.status_code == 200:
                token_data = response.json()
                
                return ParticipantToken(
                    token=token_data.get("token"),
                    room_url=f"https://{self.config.domain}.daily.co/{room_name}",
                    room_name=room_name,
                    participant_id=participant_id,
                    expires_at=datetime.now() + timedelta(hours=2)
                )
            else:
                raise Exception(f"Failed to create token: {response.text}")
                
        except Exception as e:
            print(f"Token generation error: {e}. Using simulation mode.")
            self.simulation_mode = True
            return self.generate_participant_token(session_id, room_name, participant)
    
    def start_session(self, session_id: str, room_name: str) -> Dict:
        """Start courtroom session"""
        if self.simulation_mode:
            return {
                "status": "started",
                "session_id": session_id,
                "started_at": datetime.now().isoformat(),
                "message": "Session started successfully (simulation mode)"
            }
        
        # In real mode, you might enable recording here
        try:
            # Daily.co: Start recording
            response = requests.post(
                f"{self.config.api_endpoint}/recordings/start",
                headers=self.headers,
                json={"room_name": room_name}
            )
            
            return {
                "status": "started",
                "session_id": session_id,
                "started_at": datetime.now().isoformat(),
                "recording_started": response.status_code == 200
            }
        except Exception as e:
            return {
                "status": "started",
                "session_id": session_id,
                "started_at": datetime.now().isoformat(),
                "error": str(e)
            }
    
    def end_session(self, session_id: str, room_name: str) -> Dict:
        """End courtroom session"""
        if self.simulation_mode:
            return {
                "status": "ended",
                "session_id": session_id,
                "ended_at": datetime.now().isoformat(),
                "recording_url": f"https://recordings.ai-judge.co/{session_id}.mp4",
                "message": "Session ended successfully (simulation mode)"
            }
        
        # Stop recording and close room
        try:
            # Stop recording
            recording_response = requests.post(
                f"{self.config.api_endpoint}/recordings/stop",
                headers=self.headers,
                json={"room_name": room_name}
            )
            
            # Delete room
            room_response = requests.delete(
                f"{self.config.api_endpoint}/rooms/{room_name}",
                headers=self.headers
            )
            
            recording_url = None
            if recording_response.status_code == 200:
                recording_data = recording_response.json()
                recording_url = recording_data.get("url")
            
            return {
                "status": "ended",
                "session_id": session_id,
                "ended_at": datetime.now().isoformat(),
                "recording_url": recording_url,
                "room_deleted": room_response.status_code == 200
            }
        except Exception as e:
            return {
                "status": "ended",
                "session_id": session_id,
                "ended_at": datetime.now().isoformat(),
                "error": str(e)
            }
    
    def get_session_recording(self, session_id: str, room_name: str) -> Optional[SessionRecording]:
        """Get session recording details"""
        if self.simulation_mode:
            return SessionRecording(
                session_id=session_id,
                recording_url=f"https://recordings.ai-judge.co/{session_id}.mp4",
                duration_seconds=1800,  # 30 minutes
                file_size_bytes=250_000_000,  # ~250MB
                format="mp4"
            )
        
        # Get recording from Daily.co
        try:
            response = requests.get(
                f"{self.config.api_endpoint}/recordings",
                headers=self.headers,
                params={"room_name": room_name}
            )
            
            if response.status_code == 200:
                recordings = response.json().get("data", [])
                if recordings:
                    latest = recordings[0]
                    return SessionRecording(
                        session_id=session_id,
                        recording_url=latest.get("url"),
                        duration_seconds=latest.get("duration", 0),
                        file_size_bytes=latest.get("size", 0),
                        format="mp4"
                    )
            return None
        except Exception as e:
            print(f"Recording fetch error: {e}")
            return None


# Initialize service
courtroom_service = VirtualCourtRoomService()
