# 🤖 AI Integration Guide - Enabling Real AI Analysis

This guide explains how to activate **real AI-powered legal analysis** using OpenAI GPT-4 and Anthropic Claude instead of simulated responses.

---

## 🎯 Current Status

**By default, the system runs in SIMULATION MODE:**
- ✅ All UI/UX workflows function perfectly
- ✅ Case filing, evidence upload, dashboard work
- ⚠️ AI analysis uses template-based responses (not real LLM)
- ⚠️ Judgments use rule-based logic (not AI reasoning)

**With AI Integration enabled:**
- 🚀 Real GPT-4 for legal reasoning and judgment generation
- 🚀 Real Claude for document analysis and evidence verification
- 🚀 Intelligent fraud detection based on AI analysis
- 🚀 Context-aware legal precedent matching
- 🚀 Sophisticated timeline construction from case data

---

## 📋 Prerequisites

### 1. **Get API Keys**

#### **OpenAI API Key** (Required for judgments)
1. Go to https://platform.openai.com/signup
2. Navigate to API Keys section
3. Create new secret key
4. **Pricing:** ~$0.01-0.03 per case analysis (GPT-4)
5. **Recommended minimum:** $10 credit for testing

#### **Anthropic API Key** (Optional but recommended for document analysis)
1. Go to https://console.anthropic.com/
2. Sign up and navigate to API Keys
3. Generate new API key
4. **Pricing:** ~$0.015-0.05 per document analysis (Claude-3)
5. **Recommended minimum:** $10 credit for testing

### 2. **Install Dependencies**

The AI integration requires additional Python packages:

```bash
cd /workspace/ai-judge-mvp/backend

# Install all dependencies including AI packages
pip install -r requirements.txt
```

**Key packages being installed:**
- `openai==1.6.1` - OpenAI GPT-4 integration
- `anthropic==0.8.1` - Anthropic Claude integration
- `python-dotenv==1.0.0` - Environment variable management

---

## ⚙️ Configuration Steps

### **Step 1: Create Environment File**

```bash
cd /workspace/ai-judge-mvp/backend

# Copy the example environment file
cp .env.example .env
```

### **Step 2: Add Your API Keys**

Edit the `.env` file and add your keys:

```bash
nano .env  # or use any text editor
```

**Minimum required configuration:**

```env
# ===== OpenAI Configuration =====
OPENAI_API_KEY=sk-proj-xxxxxxxxxxxxxxxxxxxx
OPENAI_MODEL=gpt-4-turbo-preview

# ===== Anthropic Configuration (Optional) =====
ANTHROPIC_API_KEY=sk-ant-xxxxxxxxxxxxxxxxxxxx
ANTHROPIC_MODEL=claude-3-opus-20240229

# ===== AI Configuration =====
ENABLE_REAL_AI=true
AI_PRIMARY_PROVIDER=openai
AI_ANALYSIS_TIMEOUT_SECONDS=30
AI_MAX_RETRIES=3
```

**Important settings:**
- `ENABLE_REAL_AI=true` - **This activates AI integration**
- `AI_PRIMARY_PROVIDER=openai` - Use OpenAI as primary (alternatives: anthropic)
- `OPENAI_API_KEY` - Your OpenAI API key (starts with `sk-proj-` or `sk-`)
- `ANTHROPIC_API_KEY` - Your Claude API key (starts with `sk-ant-`)

### **Step 3: Choose Your AI Model**

**OpenAI Models (Legal Reasoning & Judgments):**
```env
# Best quality (recommended):
OPENAI_MODEL=gpt-4-turbo-preview

# Cost-effective alternative:
OPENAI_MODEL=gpt-3.5-turbo

# Latest GPT-4:
OPENAI_MODEL=gpt-4-1106-preview
```

**Anthropic Models (Document Analysis):**
```env
# Best quality:
ANTHROPIC_MODEL=claude-3-opus-20240229

# Balanced:
ANTHROPIC_MODEL=claude-3-sonnet-20240229

# Fast & cost-effective:
ANTHROPIC_MODEL=claude-3-haiku-20240307
```

---

## 🚀 Activation & Testing

### **Step 1: Install New Dependencies**

```bash
cd /workspace/ai-judge-mvp/backend
pip install openai anthropic python-dotenv
```

### **Step 2: Restart Backend Server**

```bash
# Stop the current backend server (if running)
# Then restart with:
cd /workspace/ai-judge-mvp/backend
python3 -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

You should see:
```
INFO:     Will watch for changes in these directories: ['/workspace/ai-judge-mvp/backend']
INFO:     Uvicorn running on http://0.0.0.0:8000 (Press CTRL+C to quit)
INFO:     Started reloader process [xxxxx] using WatchFiles
INFO:     Started server process [xxxxx]
INFO:     Application startup complete.
```

### **Step 3: Verify AI Integration**

Check the backend logs for:
- ✅ **"AI services initialized successfully"** - AI is active
- ⚠️ **"WARNING: AI services not available"** - Still in simulation mode

### **Step 4: Test Real AI Analysis**

1. **Open the application**: http://localhost:5173
2. **File a test case** with detailed description
3. **Upload evidence files**
4. **Wait for AI analysis** (may take 10-30 seconds for real AI vs 1-2 seconds for simulation)
5. **Review the judgment** - should show sophisticated legal reasoning

---

## 🔍 How to Tell If Real AI Is Working

### **Simulation Mode (Default):**
- Analysis completes in 1-2 seconds
- Generic legal reasoning templates
- Simple rule-based judgments
- Fraud scores based on keyword matching
- Timeline events are predefined

### **Real AI Mode (Enabled):**
- Analysis takes 10-30 seconds (API calls)
- Detailed, context-specific legal analysis
- Sophisticated reasoning with nuanced understanding
- Dynamic fraud detection based on patterns
- Timeline constructed from actual case description
- Citations of relevant laws and precedents
- Confidence scores reflect actual analysis quality

---

## 💰 Cost Estimation

### **Per Case Analysis (Approximate):**

| Operation | Provider | Model | Cost |
|-----------|----------|-------|------|
| Case Analysis | OpenAI | GPT-4-turbo | $0.01-0.02 |
| Judgment Generation | OpenAI | GPT-4-turbo | $0.01-0.03 |
| Document Analysis | Anthropic | Claude-3-opus | $0.02-0.05 |
| **Total per case** | - | - | **$0.04-0.10** |

### **Cost-Saving Strategies:**

1. **Use GPT-3.5-turbo for analysis:**
   - 10x cheaper than GPT-4
   - Still provides good results
   - Cost: $0.001-0.003 per analysis

2. **Use Claude Haiku for documents:**
   - Very fast and cost-effective
   - Cost: $0.001-0.005 per document

3. **Hybrid approach (Recommended):**
   ```env
   # Use GPT-3.5 for initial analysis
   # Use GPT-4 only for final judgment
   OPENAI_MODEL=gpt-3.5-turbo  # Analysis
   # Switch to gpt-4-turbo-preview for judgment endpoint
   ```

### **Monthly Cost Examples:**

| Usage | Cases/Month | Cost (GPT-4) | Cost (GPT-3.5) |
|-------|-------------|--------------|----------------|
| Testing | 50 | $2-5 | $0.20-0.50 |
| Light Production | 500 | $20-50 | $2-5 |
| Medium Production | 5,000 | $200-500 | $20-50 |
| Heavy Production | 50,000 | $2,000-5,000 | $200-500 |

---

## 🎛️ AI Provider Selection

### **When to Use OpenAI (GPT-4):**
- ✅ Legal reasoning and judgment generation
- ✅ Complex contract interpretation
- ✅ Multi-step logical analysis
- ✅ Precedent matching
- ✅ Structured output (JSON)

### **When to Use Anthropic (Claude):**
- ✅ Long document analysis
- ✅ Evidence verification and summarization
- ✅ Context-heavy tasks
- ✅ Ethical and balanced analysis
- ✅ Large context windows (up to 200K tokens)

### **Recommended Configuration:**

```env
# Use OpenAI for judgments (structured, consistent)
AI_PRIMARY_PROVIDER=openai
OPENAI_MODEL=gpt-4-turbo-preview

# Use Claude for document analysis (better comprehension)
ANTHROPIC_MODEL=claude-3-sonnet-20240229
```

---

## 🔧 Advanced Configuration

### **Timeout Settings:**

```env
# How long to wait for AI response (seconds)
AI_ANALYSIS_TIMEOUT_SECONDS=30

# Number of retries on failure
AI_MAX_RETRIES=3
```

### **Rate Limiting:**

```env
# API calls per minute
API_RATE_LIMIT_PER_MINUTE=60
```

### **Fallback Strategy:**

The system automatically falls back to simulation if:
- API keys are invalid or missing
- API quota is exceeded
- Network issues occur
- Timeout is reached

No errors are shown to users - the system gracefully degrades.

---

## 🐛 Troubleshooting

### **Issue: "WARNING: AI services not available"**

**Solutions:**
1. Check `.env` file exists in backend directory
2. Verify `ENABLE_REAL_AI=true` in `.env`
3. Confirm API keys are correct (no extra spaces)
4. Install dependencies: `pip install openai anthropic python-dotenv`
5. Restart the backend server

### **Issue: "OpenAI API error: Invalid API key"**

**Solutions:**
1. Verify API key format starts with `sk-` or `sk-proj-`
2. Check for extra quotes or spaces in `.env`
3. Regenerate key from OpenAI dashboard
4. Check API key has sufficient credits

### **Issue: "Analysis takes too long"**

**Solutions:**
1. Increase timeout: `AI_ANALYSIS_TIMEOUT_SECONDS=60`
2. Switch to faster model: `gpt-3.5-turbo` or `claude-3-haiku`
3. Check internet connection
4. Verify OpenAI/Anthropic service status

### **Issue: "Rate limit exceeded"**

**Solutions:**
1. Reduce concurrent requests
2. Add delays between API calls
3. Upgrade OpenAI tier (if on free tier)
4. Implement request queuing system

---

## 📊 Monitoring AI Usage

### **Check API Usage:**

**OpenAI:**
1. Go to https://platform.openai.com/usage
2. View API call statistics
3. Monitor spending

**Anthropic:**
1. Go to https://console.anthropic.com/settings/usage
2. Track token consumption
3. Set spending limits

### **Backend Logging:**

Check backend logs for AI activity:
```bash
cd /workspace/ai-judge-mvp/backend
tail -f logs.txt  # If logging is enabled
```

Look for:
- AI analysis requests
- Response times
- Error messages
- Fallback activations

---

## 🎓 Prompt Engineering Tips

The AI services use carefully crafted prompts in `ai_services.py`. To customize:

### **For Better Legal Analysis:**
```python
# Edit _build_analysis_prompt() in ai_services.py
- Add specific legal frameworks to consider
- Include jurisdiction-specific requirements
- Add industry-specific terminology
```

### **For Improved Judgments:**
```python
# Edit _build_judgment_prompt() in ai_services.py
- Customize legal reasoning structure
- Add citation format requirements
- Specify judgment tone and formality
```

---

## 🔐 Security Best Practices

1. **Never commit `.env` file to version control**
   ```bash
   # Already in .gitignore
   echo ".env" >> .gitignore
   ```

2. **Rotate API keys regularly**
   - Change keys every 90 days
   - Immediately rotate if exposed

3. **Use environment variables in production**
   - Don't hardcode API keys
   - Use secret management systems

4. **Monitor API usage**
   - Set spending alerts
   - Review usage patterns
   - Detect anomalies

---

## 📈 Next Steps

Once real AI is working:

1. **Phase 2: Advanced Features**
   - Add user authentication
   - Implement payment processing
   - Enable email notifications

2. **Phase 3: Enterprise Features**
   - White-label customization
   - Custom jurisdiction rules
   - Bulk case processing

3. **Phase 4: Optimization**
   - Caching frequent queries
   - Fine-tuning prompts
   - Performance monitoring

---

## 📞 Support & Resources

**OpenAI Documentation:**
- API Reference: https://platform.openai.com/docs
- Model Pricing: https://openai.com/pricing
- Rate Limits: https://platform.openai.com/docs/guides/rate-limits

**Anthropic Documentation:**
- API Reference: https://docs.anthropic.com
- Model Pricing: https://www.anthropic.com/pricing
- Best Practices: https://docs.anthropic.com/claude/docs/intro-to-claude

**AI Judge Platform:**
- Main README: `README.md`
- Pending Tasks: `PENDING_TASKS.md`
- API Documentation: `API_DOCUMENTATION.md`

---

## ✅ Quick Start Checklist

- [ ] Get OpenAI API key (https://platform.openai.com)
- [ ] Get Anthropic API key (https://console.anthropic.com) [Optional]
- [ ] Copy `.env.example` to `.env`
- [ ] Add API keys to `.env` file
- [ ] Set `ENABLE_REAL_AI=true`
- [ ] Install dependencies: `pip install openai anthropic python-dotenv`
- [ ] Restart backend server
- [ ] Test with a new case
- [ ] Verify AI-generated analysis appears
- [ ] Monitor API usage and costs

---

**🎉 You're ready to use real AI-powered legal analysis!**

Test thoroughly and monitor costs during initial deployment.
