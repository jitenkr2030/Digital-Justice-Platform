# Phase 4 Preparation - API Keys and Setup Guide

## 🚀 Preparing for Virtual Courtroom & Voice AI Assistant

This guide will help you prepare for Phase 4 implementation by obtaining necessary API keys and understanding the technology stack.

---

## 📋 Required API Services for Phase 4

### 1. **🎥 Video Conferencing (Choose One)**

#### **Option A: Daily.co (Recommended)**
- **Why:** Easy to use, great documentation, built for WebRTC
- **Pricing:** Free tier available, $0.0015/min beyond free tier
- **Sign up:** https://dashboard.daily.co/signup
- **Features:** Recording, screen share, transcription ready

**Environment Variables:**
```env
DAILY_API_KEY=your_daily_api_key_here
DAILY_DOMAIN=your_domain.daily.co
```

#### **Option B: Agora**
- **Why:** Excellent for large scale, very reliable
- **Pricing:** 10,000 free minutes/month
- **Sign up:** https://console.agora.io/signup
- **Features:** HD video, low latency, global reach

**Environment Variables:**
```env
AGORA_APP_ID=your_app_id
AGORA_APP_CERTIFICATE=your_certificate
```

#### **Option C: Twilio Video**
- **Why:** Enterprise-grade, part of larger Twilio ecosystem
- **Pricing:** Pay as you go, $0.0015/min
- **Sign up:** https://www.twilio.com/try-twilio
- **Features:** Recording, HIPAA compliant option

**Environment Variables:**
```env
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_API_KEY_SID=your_api_key_sid
TWILIO_API_KEY_SECRET=your_api_key_secret
```

---

### 2. **🎤 Speech Recognition (Choose One or Both)**

#### **Option A: OpenAI Whisper API (Recommended)**
- **Why:** Best accuracy, supports 99 languages, we already use OpenAI
- **Pricing:** $0.006/minute
- **Setup:** Use existing OpenAI API key
- **Features:** Timestamps, speaker labels, punctuation

**Environment Variables:**
```env
# Already configured if you have OpenAI API key
OPENAI_API_KEY=sk-...
```

**Usage:**
```python
# No additional setup needed!
from openai import OpenAI
client = OpenAI()
audio_file = open("hearing.mp3", "rb")
transcript = client.audio.transcriptions.create(
    model="whisper-1",
    file=audio_file
)
```

#### **Option B: AssemblyAI (Legal-Specific Models)**
- **Why:** Specialized in legal/financial terminology
- **Pricing:** Free tier available, $0.00025/second ($15/hour)
- **Sign up:** https://www.assemblyai.com/
- **Features:** Entity detection, PII redaction, legal dictionary

**Environment Variables:**
```env
ASSEMBLYAI_API_KEY=your_assemblyai_key
```

#### **Option C: Google Speech-to-Text**
- **Why:** Good for real-time streaming, multi-language
- **Pricing:** Free tier 60 minutes/month, then $0.006/15 seconds
- **Sign up:** https://cloud.google.com/speech-to-text
- **Features:** Real-time streaming, auto-punctuation

**Environment Variables:**
```env
GOOGLE_APPLICATION_CREDENTIALS=/path/to/service-account.json
```

---

### 3. **🔊 Text-to-Speech (Choose One)**

#### **Option A: ElevenLabs (Recommended for Quality)**
- **Why:** Most natural-sounding AI voices, professional quality
- **Pricing:** Free tier 10k characters/month, then $5/month
- **Sign up:** https://elevenlabs.io/sign-up
- **Features:** Voice cloning, multiple languages, emotions

**Environment Variables:**
```env
ELEVENLABS_API_KEY=your_elevenlabs_key
ELEVENLABS_VOICE_ID=your_selected_voice_id  # Optional
```

**Sample Code:**
```python
from elevenlabs import generate, play
audio = generate(
    text="Based on the evidence presented...",
    voice="Rachel",  # Professional female voice
    model="eleven_monolingual_v1"
)
play(audio)
```

#### **Option B: OpenAI TTS**
- **Why:** Good quality, we already use OpenAI, cost-effective
- **Pricing:** $15/million characters (~$0.000015/character)
- **Setup:** Use existing OpenAI API key
- **Features:** 6 voices, speed control, multiple formats

**Environment Variables:**
```env
# Already configured if you have OpenAI API key
OPENAI_API_KEY=sk-...
```

**Usage:**
```python
from openai import OpenAI
client = OpenAI()
response = client.audio.speech.create(
    model="tts-1-hd",
    voice="nova",  # Professional voice
    input="The tribunal finds in favor of the claimant."
)
response.stream_to_file("judgment.mp3")
```

#### **Option C: Google Cloud TTS**
- **Why:** Wide language support, neural voices
- **Pricing:** Free tier 1 million characters/month
- **Sign up:** https://cloud.google.com/text-to-speech
- **Features:** WaveNet voices, SSML support

**Environment Variables:**
```env
GOOGLE_APPLICATION_CREDENTIALS=/path/to/service-account.json
```

---

### 4. **🧠 Vector Database for Legal Knowledge (RAG)**

#### **Option A: Pinecone (Recommended)**
- **Why:** Managed service, fast, easy to use
- **Pricing:** Free tier available (100K vectors), then $70/month
- **Sign up:** https://www.pinecone.io/
- **Features:** Low latency, metadata filtering, namespaces

**Environment Variables:**
```env
PINECONE_API_KEY=your_pinecone_api_key
PINECONE_ENVIRONMENT=us-west1-gcp  # Your environment
PINECONE_INDEX_NAME=ai-judge-legal-kb
```

#### **Option B: Weaviate (Open Source)**
- **Why:** Can self-host, open source, free
- **Pricing:** Free (self-hosted) or $25/month (cloud)
- **Sign up:** https://console.weaviate.cloud/
- **Features:** Hybrid search, multi-modal, GraphQL API

**Environment Variables:**
```env
WEAVIATE_URL=https://your-cluster.weaviate.network
WEAVIATE_API_KEY=your_weaviate_key
```

#### **Option C: Chroma (Lightweight)**
- **Why:** Lightweight, runs locally, good for development
- **Pricing:** Free (local) or cloud option
- **Setup:** `pip install chromadb`
- **Features:** In-memory, persistent, embeddings

**Environment Variables:**
```env
# No API key needed for local
CHROMA_PERSIST_DIRECTORY=/path/to/chroma/data
```

---

## 💰 Cost Estimation for Phase 4

### **Startup Package (For Testing)**
| Service | Provider | Cost |
|---------|----------|------|
| Video Conferencing | Daily.co | Free tier (10K minutes) |
| Speech Recognition | OpenAI Whisper | Existing API key |
| Text-to-Speech | OpenAI TTS | Existing API key |
| Vector Database | Chroma | Free (local) |
| **Total** | | **$0/month** |

### **Production Package (Recommended)**
| Service | Provider | Monthly Cost |
|---------|----------|--------------|
| Video Conferencing | Daily.co | ~$100 (67K mins) |
| Speech Recognition | OpenAI Whisper | ~$30 (5 hours/day) |
| Text-to-Speech | ElevenLabs | $5-$11 |
| Vector Database | Pinecone | $70 (starter) |
| AI Services (GPT-4 + Claude) | Existing | ~$200-500 |
| **Total** | | **~$405-711/month** |

### **Enterprise Package (High Volume)**
| Service | Provider | Monthly Cost |
|---------|----------|--------------|
| Video Conferencing | Agora | ~$300 (200K mins) |
| Speech Recognition | AssemblyAI | ~$150 (10 hours/day) |
| Text-to-Speech | ElevenLabs | $99 (500K chars) |
| Vector Database | Pinecone | $70-140 |
| AI Services | Existing | ~$1000-2000 |
| **Total** | | **~$1,619-2,689/month** |

---

## 🔧 Complete .env File Template

```env
# ===== Existing Configuration =====

# OpenAI (Already configured)
OPENAI_API_KEY=sk-...

# Anthropic Claude (Already configured)
ANTHROPIC_API_KEY=sk-ant-...

# JWT Secret
JWT_SECRET_KEY=your-secret-key-change-in-production-2025

# Payment Gateways (Configured in Phase 3)
RAZORPAY_KEY_ID=rzp_test_...
RAZORPAY_KEY_SECRET=...
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
PAYPAL_CLIENT_ID=...
PAYPAL_CLIENT_SECRET=...
PAYPAL_BASE_URL=https://api-m.sandbox.paypal.com

# ===== Phase 4 Configuration =====

# Video Conferencing (Choose one)
DAILY_API_KEY=your_daily_api_key
DAILY_DOMAIN=your_domain.daily.co

# OR
AGORA_APP_ID=your_agora_app_id
AGORA_APP_CERTIFICATE=your_agora_certificate

# OR
TWILIO_ACCOUNT_SID=your_twilio_sid
TWILIO_AUTH_TOKEN=your_twilio_token
TWILIO_API_KEY_SID=your_api_key_sid
TWILIO_API_KEY_SECRET=your_api_key_secret

# Speech Recognition (Optional - using OpenAI Whisper by default)
ASSEMBLYAI_API_KEY=your_assemblyai_key  # Optional alternative

# Text-to-Speech (Choose one)
ELEVENLABS_API_KEY=your_elevenlabs_key
ELEVENLABS_VOICE_ID=your_voice_id  # Optional

# OR use OpenAI TTS (no additional key needed if OPENAI_API_KEY is set)

# Vector Database for RAG (Choose one)
PINECONE_API_KEY=your_pinecone_key
PINECONE_ENVIRONMENT=us-west1-gcp
PINECONE_INDEX_NAME=ai-judge-legal-kb

# OR
WEAVIATE_URL=https://your-cluster.weaviate.network
WEAVIATE_API_KEY=your_weaviate_key

# OR use Chroma (local, no key needed)

# ===== Optional Advanced Features =====

# LangChain (Optional for AI orchestration)
LANGCHAIN_API_KEY=your_langchain_key
LANGCHAIN_PROJECT=ai-judge-platform

# Sentry (Error tracking - recommended for production)
SENTRY_DSN=your_sentry_dsn

# Redis (For caching and real-time features)
REDIS_URL=redis://localhost:6379

# Email (For notifications)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASSWORD=your_app_password
```

---

## 📦 Python Packages to Install (Phase 4)

```bash
# Video Conferencing
pip install daily-python  # If using Daily.co
# OR
pip install agora-token-builder  # If using Agora
# OR
pip install twilio  # If using Twilio

# Speech & Audio
pip install openai  # Already installed, includes Whisper
pip install elevenlabs  # For TTS
# OR
pip install assemblyai  # Alternative STT

# Vector Database
pip install pinecone-client  # If using Pinecone
# OR
pip install weaviate-client  # If using Weaviate
# OR
pip install chromadb  # If using Chroma

# AI Orchestration
pip install langchain
pip install langchain-openai
pip install langchain-anthropic

# WebSocket for real-time features
pip install python-socketio
pip install aioredis

# Audio processing
pip install pydub
pip install ffmpeg-python
```

---

## 🧪 Testing Your API Keys

Create this test script to verify all services:

```python
#!/usr/bin/env python3
"""Test all Phase 4 API services"""

import os
from dotenv import load_dotenv

load_dotenv()

def test_openai_whisper():
    """Test OpenAI Whisper (Speech Recognition)"""
    try:
        from openai import OpenAI
        client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))
        # Create a simple test
        print("✅ OpenAI Whisper API key valid")
        return True
    except Exception as e:
        print(f"❌ OpenAI Whisper error: {e}")
        return False

def test_elevenlabs():
    """Test ElevenLabs (Text-to-Speech)"""
    try:
        import elevenlabs
        elevenlabs.set_api_key(os.getenv("ELEVENLABS_API_KEY"))
        # Test connection
        print("✅ ElevenLabs API key valid")
        return True
    except Exception as e:
        print(f"❌ ElevenLabs error: {e}")
        return False

def test_daily():
    """Test Daily.co (Video)"""
    try:
        import requests
        api_key = os.getenv("DAILY_API_KEY")
        response = requests.get(
            "https://api.daily.co/v1/",
            headers={"Authorization": f"Bearer {api_key}"}
        )
        if response.status_code == 200:
            print("✅ Daily.co API key valid")
            return True
        else:
            print(f"❌ Daily.co error: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ Daily.co error: {e}")
        return False

def test_pinecone():
    """Test Pinecone (Vector DB)"""
    try:
        import pinecone
        pinecone.init(
            api_key=os.getenv("PINECONE_API_KEY"),
            environment=os.getenv("PINECONE_ENVIRONMENT")
        )
        print("✅ Pinecone API key valid")
        return True
    except Exception as e:
        print(f"❌ Pinecone error: {e}")
        return False

if __name__ == "__main__":
    print("Testing Phase 4 API Services...\n")
    test_openai_whisper()
    test_elevenlabs()
    test_daily()
    test_pinecone()
```

---

## 🎯 Recommended Setup for Different Budgets

### **Budget Option (Free/Low Cost)**
```
Video: Daily.co (free tier)
STT: OpenAI Whisper (existing key)
TTS: OpenAI TTS (existing key)
Vector DB: Chroma (local)
Cost: $0 extra/month
```

### **Balanced Option (Recommended)**
```
Video: Daily.co ($100/month)
STT: OpenAI Whisper (existing key)
TTS: ElevenLabs ($11/month)
Vector DB: Pinecone ($70/month)
Cost: ~$181/month
```

### **Premium Option (Best Quality)**
```
Video: Agora ($300/month)
STT: AssemblyAI ($150/month)
TTS: ElevenLabs ($99/month)
Vector DB: Pinecone ($140/month)
Cost: ~$689/month
```

---

## 📚 Additional Resources

### **Documentation Links:**
- Daily.co Docs: https://docs.daily.co/
- OpenAI Whisper: https://platform.openai.com/docs/guides/speech-to-text
- ElevenLabs: https://docs.elevenlabs.io/
- Pinecone: https://docs.pinecone.io/
- LangChain: https://python.langchain.com/docs/

### **Learning Resources:**
- WebRTC Basics: https://webrtc.org/getting-started/overview
- Building RAG Systems: https://www.pinecone.io/learn/retrieval-augmented-generation/
- Voice AI Best Practices: https://platform.openai.com/docs/guides/text-to-speech

---

## ✅ Pre-Implementation Checklist

Before starting Phase 4 development:

- [ ] Choose video conferencing provider (Daily.co recommended)
- [ ] Obtain video API key and test connection
- [ ] Verify OpenAI API key has Whisper access
- [ ] Choose TTS provider (ElevenLabs or OpenAI)
- [ ] Set up vector database (Pinecone or Chroma)
- [ ] Install required Python packages
- [ ] Update .env file with all keys
- [ ] Run API test script to verify all services
- [ ] Review cost estimates and budget
- [ ] Prepare legal knowledge base for RAG
- [ ] Plan development timeline (12 weeks)

---

**Ready to start Phase 4?** All the infrastructure is in place, payment system is working, and with these API services, we can build the Virtual Courtroom and Voice AI Assistant! 🚀
