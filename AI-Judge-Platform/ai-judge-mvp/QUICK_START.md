# Quick Start Guide

## 🚀 5-Minute Setup

### Step 1: Start Backend (Terminal 1)

```bash
cd ai-judge-platform/backend
pip install -r requirements.txt
python main.py
```

✅ Backend running at: http://localhost:8000

### Step 2: Start Frontend (Terminal 2)

```bash
cd ai-judge-platform/frontend
npm install
npm run dev
```

✅ Frontend running at: http://localhost:3000

### Step 3: Use the Application

1. **Open Browser**: http://localhost:3000
2. **File a Case**: Click "File New Case" button
3. **Fill Details**: Add dispute information and upload evidence
4. **Analyze**: Click "Start AI Analysis" on case page
5. **Get Judgment**: Click "Generate AI Judgment" after analysis

## 📱 Demo Flow

### Example Case

**Category**: Contract Dispute  
**Claimant**: John Smith (john@email.com)  
**Respondent**: ABC Corp (contact@abc.com)  
**Amount**: $5,000  
**Description**: 
```
Freelance web development contract signed on Oct 15, 2025. 
Agreement was to deliver website by Nov 1, 2025 for $5,000.
Website was delivered on time with all requirements met.
Client refuses to pay, claiming quality issues not specified in contract.
```

**Evidence**: Upload screenshots of contract, delivered website, email communications

### Expected Results

- **Analysis**: Timeline constructed, fraud score: 15% (low risk)
- **Judgment**: Ruling in favor of claimant, recommended payment: $4,250 + costs
- **Confidence**: 82%

## 🔍 Testing the System

1. Create multiple cases with different categories
2. Upload various file types (PDF, images, documents)
3. Filter cases by status on dashboard
4. Search for cases by name or case number
5. View complete analysis and judgment details

## ⚡ Quick Commands

```bash
# Backend
cd backend && python main.py

# Frontend  
cd frontend && npm run dev

# Build frontend for production
cd frontend && npm run build

# View API docs
# Visit: http://localhost:8000/docs
```

## 🐛 Troubleshooting

**Issue**: Backend won't start  
**Solution**: Make sure Python 3.8+ is installed and requirements are installed

**Issue**: Frontend won't start  
**Solution**: Delete node_modules and package-lock.json, run `npm install` again

**Issue**: Can't upload files  
**Solution**: Check that backend `uploads/` directory exists and has write permissions

**Issue**: Cases not appearing  
**Solution**: Check browser console for API errors, ensure backend is running

## 📊 API Testing (Optional)

Use the interactive API docs at http://localhost:8000/docs to:

- Test endpoints directly
- View request/response schemas
- Understand API structure

## 🎯 Next Steps

After testing the MVP, see `PENDING_TASKS.md` for:
- AI/LLM integration tasks
- Production deployment steps
- Advanced features to implement
- Security enhancements needed

---

**Need Help?** Check the main README.md for detailed documentation.
