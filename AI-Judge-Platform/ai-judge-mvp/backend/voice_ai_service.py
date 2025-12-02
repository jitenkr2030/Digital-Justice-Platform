"""
Voice AI Service
Real-time voice-based AI legal assistant with STT, TTS, and RAG
"""

import uuid
import base64
import json
from datetime import datetime, timedelta
from typing import Optional, List, Dict
import requests
import os

from voice_ai_models import (
    VoiceSessionCreate, VoiceSessionResponse, VoiceInput,
    VoiceTranscript, VoiceMessage, VoiceResponse, VoiceAIConfig,
    LegalQueryRequest, LegalQueryResponse, VoiceAnalysis,
    ConversationMode, VoiceModel, VoiceProvider
)


class VoiceAIService:
    """
    Voice-based AI Legal Assistant
    Features: Speech-to-Text (Whisper), Text-to-Speech (ElevenLabs), RAG
    Supports simulation mode for testing
    """
    
    def __init__(self, config: Optional[VoiceAIConfig] = None):
        self.config = config or VoiceAIConfig()
        self.simulation_mode = self.config.simulation_mode
        
        # API configuration
        self.openai_api_key = self.config.openai_api_key or os.getenv("OPENAI_API_KEY")
        self.elevenlabs_api_key = self.config.elevenlabs_api_key or os.getenv("ELEVENLABS_API_KEY")
        
        # Enable simulation if no keys
        if not self.openai_api_key or not self.elevenlabs_api_key:
            self.simulation_mode = True
        
        # Initialize vector database for legal knowledge (RAG)
        if self.config.enable_rag and not self.simulation_mode:
            self._init_vector_db()
        
        # Legal knowledge base (simplified for simulation)
        self.legal_knowledge = self._load_legal_knowledge()
    
    def _init_vector_db(self):
        """Initialize ChromaDB for legal knowledge base"""
        try:
            import chromadb
            self.chroma_client = chromadb.Client()
            
            # Create or get legal knowledge collection
            self.legal_collection = self.chroma_client.get_or_create_collection(
                name="legal_knowledge",
                metadata={"description": "Legal documents and case law"}
            )
        except Exception as e:
            print(f"ChromaDB initialization failed: {e}. Using simulation mode.")
            self.simulation_mode = True
    
    def _load_legal_knowledge(self) -> Dict[str, List[str]]:
        """Load basic legal knowledge for simulation"""
        return {
            "contract_law": [
                "A contract requires offer, acceptance, and consideration.",
                "Contracts can be written or oral, but written contracts are easier to enforce.",
                "Breach of contract occurs when one party fails to fulfill obligations.",
                "Damages for breach can include compensatory, consequential, or punitive damages."
            ],
            "property_law": [
                "Property disputes often involve boundary issues, easements, or adverse possession.",
                "Title to property must be clear and transferable.",
                "Landlord-tenant disputes require proper notice and due process.",
                "Eviction procedures must follow state-specific laws."
            ],
            "employment_law": [
                "Employment can be at-will or contract-based.",
                "Wrongful termination claims require proof of illegal discrimination or retaliation.",
                "Wage disputes must comply with federal and state minimum wage laws.",
                "Non-compete agreements must be reasonable in scope and duration."
            ],
            "tort_law": [
                "Negligence requires duty, breach, causation, and damages.",
                "Personal injury claims must be filed within statute of limitations.",
                "Comparative negligence can reduce damages based on plaintiff's fault.",
                "Intentional torts include assault, battery, and defamation."
            ]
        }
    
    def create_session(self, session_create: VoiceSessionCreate) -> VoiceSessionResponse:
        """Create new voice AI session"""
        session_id = str(uuid.uuid4())
        
        return VoiceSessionResponse(
            session_id=session_id,
            user_id=session_create.user_id,
            case_id=session_create.case_id,
            mode=session_create.mode,
            status="active",
            language=session_create.language,
            voice_model=session_create.voice_model,
            started_at=datetime.now(),
            ended_at=None,
            duration_seconds=0,
            message_count=0,
            transcript_id=None
        )
    
    def transcribe_audio(self, voice_input: VoiceInput) -> VoiceTranscript:
        """
        Convert speech to text using OpenAI Whisper
        """
        if self.simulation_mode:
            # Simulation mode - return mock transcript
            mock_texts = [
                "I would like to discuss my contract dispute case.",
                "Can you explain the process for filing a property claim?",
                "What are my rights in an employment termination situation?",
                "I need help understanding the arbitration process.",
                "How long does a typical case resolution take?"
            ]
            
            import random
            return VoiceTranscript(
                text=random.choice(mock_texts),
                confidence=0.95,
                language="en",
                duration_seconds=3.5,
                words=None
            )
        
        # Real Whisper API transcription
        try:
            # Decode base64 audio if provided
            if voice_input.audio_data:
                audio_bytes = base64.b64decode(voice_input.audio_data)
                
                # Call OpenAI Whisper API
                response = requests.post(
                    "https://api.openai.com/v1/audio/transcriptions",
                    headers={
                        "Authorization": f"Bearer {self.openai_api_key}"
                    },
                    files={
                        "file": ("audio.webm", audio_bytes, "audio/webm"),
                        "model": (None, self.config.whisper_model),
                        "response_format": (None, "verbose_json")
                    }
                )
                
                if response.status_code == 200:
                    data = response.json()
                    return VoiceTranscript(
                        text=data.get("text"),
                        confidence=1.0,  # Whisper doesn't return confidence
                        language=data.get("language", "en"),
                        duration_seconds=data.get("duration", 0),
                        words=data.get("words", [])
                    )
                else:
                    raise Exception(f"Whisper API error: {response.text}")
            
            # Handle audio URL
            elif voice_input.audio_url:
                # Download and transcribe
                audio_response = requests.get(voice_input.audio_url)
                audio_bytes = audio_response.content
                
                # Similar API call as above
                response = requests.post(
                    "https://api.openai.com/v1/audio/transcriptions",
                    headers={
                        "Authorization": f"Bearer {self.openai_api_key}"
                    },
                    files={
                        "file": ("audio.webm", audio_bytes, "audio/webm"),
                        "model": (None, self.config.whisper_model)
                    }
                )
                
                if response.status_code == 200:
                    data = response.json()
                    return VoiceTranscript(
                        text=data.get("text"),
                        confidence=1.0,
                        language="en",
                        duration_seconds=3.0
                    )
        
        except Exception as e:
            print(f"Transcription error: {e}. Using simulation mode.")
            self.simulation_mode = True
            return self.transcribe_audio(voice_input)
    
    def process_legal_query(self, query_request: LegalQueryRequest,
                           case_context: Optional[Dict] = None) -> LegalQueryResponse:
        """
        Process legal query with RAG (Retrieval Augmented Generation)
        """
        # Extract relevant legal knowledge
        relevant_docs = self._retrieve_relevant_knowledge(query_request.query)
        
        # Build context
        context = self._build_legal_context(
            query_request.query,
            relevant_docs,
            case_context if query_request.include_case_context else None
        )
        
        # Generate response using AI
        ai_response = self._generate_ai_response(query_request.query, context)
        
        return LegalQueryResponse(
            session_id=query_request.session_id,
            query=query_request.query,
            response=ai_response["text"],
            audio_url=ai_response.get("audio_url"),
            confidence=ai_response.get("confidence", 0.9),
            sources=relevant_docs,
            relevant_laws=ai_response.get("laws", []),
            suggestions=ai_response.get("suggestions", []),
            timestamp=datetime.now()
        )
    
    def _retrieve_relevant_knowledge(self, query: str) -> List[str]:
        """Retrieve relevant legal documents (RAG)"""
        if self.simulation_mode:
            # Simple keyword matching for simulation
            query_lower = query.lower()
            relevant = []
            
            if "contract" in query_lower:
                relevant.extend(self.legal_knowledge["contract_law"][:2])
            if "property" in query_lower or "landlord" in query_lower:
                relevant.extend(self.legal_knowledge["property_law"][:2])
            if "employment" in query_lower or "termination" in query_lower:
                relevant.extend(self.legal_knowledge["employment_law"][:2])
            if "negligence" in query_lower or "injury" in query_lower:
                relevant.extend(self.legal_knowledge["tort_law"][:2])
            
            return relevant if relevant else ["General legal principles apply to this matter."]
        
        # Real vector search with ChromaDB
        try:
            results = self.legal_collection.query(
                query_texts=[query],
                n_results=self.config.max_context_docs
            )
            return results.get("documents", [[]])[0]
        except Exception as e:
            print(f"Vector search error: {e}")
            return []
    
    def _build_legal_context(self, query: str, relevant_docs: List[str],
                            case_context: Optional[Dict]) -> str:
        """Build context for AI response"""
        context_parts = [
            "You are an AI legal assistant providing guidance on dispute resolution.",
            "\nRelevant Legal Knowledge:"
        ]
        
        for i, doc in enumerate(relevant_docs, 1):
            context_parts.append(f"{i}. {doc}")
        
        if case_context:
            context_parts.append("\nCase Context:")
            context_parts.append(f"Category: {case_context.get('category', 'N/A')}")
            context_parts.append(f"Status: {case_context.get('status', 'N/A')}")
            if case_context.get('description'):
                context_parts.append(f"Description: {case_context['description']}")
        
        context_parts.append(f"\nUser Query: {query}")
        
        return "\n".join(context_parts)
    
    def _generate_ai_response(self, query: str, context: str) -> Dict:
        """Generate AI response with legal knowledge"""
        if self.simulation_mode:
            # Mock responses based on query type
            if "contract" in query.lower():
                response_text = """Based on contract law principles, you have several options:

1. **Review the Contract**: Examine all terms, conditions, and clauses
2. **Document the Breach**: Gather evidence of non-performance
3. **Send Notice**: Provide formal notice of breach to the other party
4. **Attempt Resolution**: Consider negotiation or mediation first
5. **Legal Action**: Filing a claim if resolution fails

The strength of your case depends on clear evidence of breach and demonstrable damages. I recommend uploading your contract documents for detailed analysis."""

            elif "employment" in query.lower():
                response_text = """In employment termination matters, key considerations include:

1. **Employment Type**: At-will vs. contract-based employment
2. **Reason for Termination**: Was it discriminatory or retaliatory?
3. **Documentation**: Keep all employment records, emails, and notices
4. **Timing**: File claims within statutory deadlines
5. **Remedies**: May include back pay, reinstatement, or damages

I can help you evaluate the circumstances and determine if you have grounds for a wrongful termination claim."""

            else:
                response_text = """Thank you for your question. To provide the most accurate guidance:

1. **Clarify Details**: Help me understand the specific circumstances
2. **Review Documents**: Upload relevant documents for analysis
3. **Legal Framework**: I'll identify applicable laws and precedents
4. **Options**: I'll outline your potential courses of action
5. **Next Steps**: I'll recommend the best path forward

Feel free to provide more details or ask follow-up questions. I'm here to help guide you through the dispute resolution process."""

            return {
                "text": response_text,
                "confidence": 0.92,
                "laws": ["Contract Law - Breach Provisions", "State Civil Code"],
                "suggestions": [
                    "Upload relevant documents",
                    "Schedule a virtual courtroom hearing",
                    "Consider mediation options"
                ]
            }
        
        # Real AI generation with OpenAI GPT-4
        try:
            response = requests.post(
                "https://api.openai.com/v1/chat/completions",
                headers={
                    "Authorization": f"Bearer {self.openai_api_key}",
                    "Content-Type": "application/json"
                },
                json={
                    "model": "gpt-4",
                    "messages": [
                        {"role": "system", "content": context},
                        {"role": "user", "content": query}
                    ],
                    "max_tokens": self.config.max_response_tokens,
                    "temperature": self.config.temperature
                }
            )
            
            if response.status_code == 200:
                data = response.json()
                return {
                    "text": data["choices"][0]["message"]["content"],
                    "confidence": 0.9,
                    "laws": [],
                    "suggestions": []
                }
        except Exception as e:
            print(f"AI generation error: {e}")
            self.simulation_mode = True
            return self._generate_ai_response(query, context)
    
    def synthesize_speech(self, text: str, voice_model: VoiceModel) -> VoiceResponse:
        """
        Convert text to speech using ElevenLabs
        """
        if self.simulation_mode:
            # Return mock audio URL
            return VoiceResponse(
                session_id="",
                text=text,
                audio_data=None,
                audio_url=f"https://audio.ai-judge.co/response_{uuid.uuid4()}.mp3",
                duration_seconds=len(text.split()) * 0.4,  # ~0.4 sec per word
                voice_model=voice_model,
                legal_context=None
            )
        
        # Real ElevenLabs TTS
        try:
            # ElevenLabs voice IDs
            voice_mapping = {
                VoiceModel.JUDGE_AI_VOICE: "21m00Tcm4TlvDq8ikWAM",  # Rachel voice
                VoiceModel.ELEVENLABS_MULTILINGUAL: "pNInz6obpgDQGcFmaJgB"
            }
            
            voice_id = voice_mapping.get(voice_model, voice_mapping[VoiceModel.JUDGE_AI_VOICE])
            
            response = requests.post(
                f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}",
                headers={
                    "xi-api-key": self.elevenlabs_api_key,
                    "Content-Type": "application/json"
                },
                json={
                    "text": text,
                    "model_id": "eleven_multilingual_v2",
                    "voice_settings": {
                        "stability": 0.5,
                        "similarity_boost": 0.75
                    }
                }
            )
            
            if response.status_code == 200:
                audio_bytes = response.content
                audio_base64 = base64.b64encode(audio_bytes).decode('utf-8')
                
                return VoiceResponse(
                    session_id="",
                    text=text,
                    audio_data=audio_base64,
                    audio_url=None,
                    duration_seconds=len(text.split()) * 0.4,
                    voice_model=voice_model,
                    legal_context=None
                )
        except Exception as e:
            print(f"TTS error: {e}. Using simulation mode.")
            self.simulation_mode = True
            return self.synthesize_speech(text, voice_model)
    
    def get_session_analysis(self, session_id: str, messages: List[VoiceMessage]) -> VoiceAnalysis:
        """Analyze voice session for insights"""
        user_messages = [m for m in messages if m.role == "user"]
        ai_messages = [m for m in messages if m.role == "assistant"]
        
        # Extract topics from conversation
        all_text = " ".join([m.text for m in messages])
        topics = self._extract_topics(all_text)
        
        return VoiceAnalysis(
            session_id=session_id,
            total_messages=len(messages),
            user_messages=len(user_messages),
            ai_messages=len(ai_messages),
            average_confidence=0.92,
            total_duration_seconds=sum([3 for _ in messages]),  # Estimate
            key_topics=topics,
            legal_issues_discussed=[
                "Contract breach",
                "Damages calculation",
                "Evidence requirements"
            ],
            recommendations=[
                "Upload contract documents",
                "Schedule virtual hearing",
                "Prepare witness statements"
            ]
        )
    
    def _extract_topics(self, text: str) -> List[str]:
        """Extract key topics from conversation"""
        topics = []
        keywords = {
            "contract": "Contract Law",
            "property": "Property Dispute",
            "employment": "Employment Law",
            "negligence": "Tort Law",
            "damages": "Damages Assessment",
            "evidence": "Evidence Review"
        }
        
        text_lower = text.lower()
        for keyword, topic in keywords.items():
            if keyword in text_lower and topic not in topics:
                topics.append(topic)
        
        return topics if topics else ["General Legal Consultation"]


# Initialize service
voice_ai_service = VoiceAIService()
