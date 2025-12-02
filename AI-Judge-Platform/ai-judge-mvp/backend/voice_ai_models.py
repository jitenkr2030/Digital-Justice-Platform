"""
Voice AI Models
Data structures for voice-based AI legal assistant
"""

from pydantic import BaseModel
from typing import Optional, List, Dict
from datetime import datetime
from enum import Enum


class VoiceProvider(str, Enum):
    """Voice service providers"""
    ELEVENLABS = "elevenlabs"
    OPENAI_TTS = "openai_tts"
    GOOGLE_TTS = "google_tts"
    SIMULATION = "simulation"


class VoiceModel(str, Enum):
    """Available voice models"""
    ELEVENLABS_MULTILINGUAL = "eleven_multilingual_v2"
    OPENAI_ALLOY = "alloy"
    OPENAI_ECHO = "echo"
    OPENAI_NOVA = "nova"
    JUDGE_AI_VOICE = "judge_ai_professional"


class ConversationMode(str, Enum):
    """Voice conversation modes"""
    CONSULTATION = "consultation"  # General legal questions
    CASE_REVIEW = "case_review"    # Review specific case
    HEARING_PREP = "hearing_prep"  # Prepare for virtual hearing
    FOLLOW_UP = "follow_up"        # Follow-up on existing case


class VoiceSessionCreate(BaseModel):
    """Create voice AI session"""
    user_id: str
    case_id: Optional[str] = None
    mode: ConversationMode = ConversationMode.CONSULTATION
    language: str = "en"
    voice_model: VoiceModel = VoiceModel.JUDGE_AI_VOICE


class VoiceSessionResponse(BaseModel):
    """Voice session details"""
    session_id: str
    user_id: str
    case_id: Optional[str]
    mode: ConversationMode
    status: str  # active, paused, completed
    language: str
    voice_model: VoiceModel
    started_at: datetime
    ended_at: Optional[datetime]
    duration_seconds: int
    message_count: int
    transcript_id: Optional[str]


class VoiceInput(BaseModel):
    """Voice input for processing"""
    session_id: str
    audio_data: Optional[str] = None  # Base64 encoded audio
    audio_url: Optional[str] = None   # URL to audio file
    format: str = "webm"              # webm, wav, mp3
    sample_rate: int = 16000


class VoiceTranscript(BaseModel):
    """Transcription result"""
    text: str
    confidence: float
    language: str
    duration_seconds: float
    words: Optional[List[Dict]] = None  # Word-level timestamps


class VoiceMessage(BaseModel):
    """Voice conversation message"""
    session_id: str
    role: str  # user, assistant
    text: str
    audio_url: Optional[str] = None
    timestamp: datetime
    confidence: Optional[float] = None


class VoiceResponse(BaseModel):
    """AI voice response"""
    session_id: str
    text: str
    audio_data: Optional[str] = None  # Base64 encoded
    audio_url: Optional[str] = None
    duration_seconds: float
    voice_model: VoiceModel
    legal_context: Optional[Dict] = None


class LegalQueryRequest(BaseModel):
    """Legal query via voice"""
    session_id: str
    query: str
    case_id: Optional[str] = None
    include_case_context: bool = True


class LegalQueryResponse(BaseModel):
    """AI legal response"""
    session_id: str
    query: str
    response: str
    audio_url: Optional[str] = None
    confidence: float
    sources: List[str] = []
    relevant_laws: List[str] = []
    suggestions: List[str] = []
    timestamp: datetime


class VoiceAnalysis(BaseModel):
    """Voice conversation analysis"""
    session_id: str
    total_messages: int
    user_messages: int
    ai_messages: int
    average_confidence: float
    total_duration_seconds: int
    key_topics: List[str]
    legal_issues_discussed: List[str]
    recommendations: List[str]


# Voice AI Configuration
class VoiceAIConfig(BaseModel):
    """Voice AI system configuration"""
    # Speech-to-Text (STT)
    stt_provider: str = "openai_whisper"
    whisper_model: str = "whisper-1"
    
    # Text-to-Speech (TTS)
    tts_provider: VoiceProvider = VoiceProvider.ELEVENLABS
    default_voice: VoiceModel = VoiceModel.JUDGE_AI_VOICE
    
    # API Keys
    openai_api_key: Optional[str] = None
    elevenlabs_api_key: Optional[str] = None
    
    # Vector Database (RAG)
    vector_db: str = "chromadb"
    embedding_model: str = "text-embedding-3-small"
    
    # Simulation mode
    simulation_mode: bool = True
    
    # Audio settings
    audio_format: str = "webm"
    sample_rate: int = 16000
    channels: int = 1
    
    # Response settings
    max_response_tokens: int = 500
    temperature: float = 0.7
    streaming: bool = True
    
    # Legal knowledge base
    enable_rag: bool = True
    max_context_docs: int = 5
    similarity_threshold: float = 0.75


class KnowledgeDocument(BaseModel):
    """Legal knowledge base document"""
    doc_id: str
    title: str
    content: str
    category: str
    jurisdiction: str
    source: str
    last_updated: datetime


class VoiceSessionTranscript(BaseModel):
    """Complete session transcript"""
    session_id: str
    messages: List[VoiceMessage]
    summary: str
    key_points: List[str]
    legal_issues: List[str]
    total_duration: int
    created_at: datetime
