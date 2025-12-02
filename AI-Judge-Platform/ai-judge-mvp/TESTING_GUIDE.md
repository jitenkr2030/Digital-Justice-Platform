# 🧪 AI Judge Platform - Testing Guide

## ✅ System Status

**Both servers are running successfully!**

### 🔵 Backend Server
- **URL:** `http://localhost:8000`
- **Status:** ✅ Running
- **API Docs:** `http://localhost:8000/docs` (FastAPI interactive documentation)
- **Process:** `backend-server`

### 🟢 Frontend Server
- **URL:** `http://localhost:5173`
- **Status:** ✅ Running
- **Network URL:** `http://172.17.142.177:5173`
- **Process:** `frontend-server`

---

## 🎯 How to Test the MVP

### **1. Access the Application**

Open your browser and navigate to:
```
http://localhost:5173
```

You should see the **AI Judge Platform** homepage with:
- Hero section with "Fair, Fast, and Final Digital Dispute Resolution"
- Features showcase
- Statistics display
- "File a Case" and "View Dashboard" buttons

---

### **2. Test Case Filing Flow**

**Step 1:** Click **"File a Case"** button on the homepage

**Step 2:** Fill out the case form:
- **Case Type:** Select from dropdown (Contract Dispute, E-commerce Dispute, Property Dispute, etc.)
- **Case Title:** e.g., "Freelance Payment Dispute"
- **Description:** Provide detailed description of the dispute
- **Upload Evidence:** Drag & drop or click to upload files (contracts, screenshots, receipts)

**Step 3:** Click **"Submit Case"**

**Step 4:** System will:
- Create the case
- Assign a unique case ID
- Start AI analysis (simulated)
- Redirect you to the case detail page

---

### **3. Test AI Analysis Features**

On the **Case Detail Page**, you should see:

#### **📊 Case Information**
- Case ID, Type, Status
- Title and description
- Submission timestamp

#### **📁 Evidence Section**
- List of uploaded files
- File preview/download capability
- File type icons

#### **🤖 AI Analysis Section**
- **Fraud Detection Score:** Radial progress chart (0-100)
- **Evidence Verification:** Status of each evidence file
- **Timeline Construction:** Chronological events
- **Key Findings:** AI-extracted insights

#### **⚖️ AI Judgment Section**
- **Recommendation:** Settlement/ruling/dismissal
- **Legal Reasoning:** Detailed explanation
- **Applicable Laws:** Relevant legal references
- **Confidence Score:** AI confidence level (percentage)

---

### **4. Test Dashboard Features**

Click **"View Dashboard"** to access the case management dashboard:

#### **Features to Test:**
- **Search:** Type case title or ID in search bar
- **Filter by Status:**
  - All Cases
  - Pending (just filed)
  - Analyzing (AI processing)
  - Completed (judgment issued)
- **Case Cards:** Click any case to view details
- **Quick Stats:** Total cases, resolution time

---

### **5. Test API Endpoints (Optional)**

Open the interactive API documentation:
```
http://localhost:8000/docs
```

#### **Available Endpoints:**

**POST `/api/cases`** - Create new case
```bash
curl -X POST http://localhost:8000/api/cases \
  -H "Content-Type: application/json" \
  -d '{
    "case_type": "contract",
    "title": "Test Case",
    "description": "Testing API endpoint"
  }'
```

**GET `/api/cases`** - List all cases
```bash
curl http://localhost:8000/api/cases
```

**GET `/api/cases/{case_id}`** - Get specific case
```bash
curl http://localhost:8000/api/cases/CASE_ABC123
```

**POST `/api/cases/{case_id}/evidence`** - Upload evidence
```bash
curl -X POST http://localhost:8000/api/cases/CASE_ABC123/evidence \
  -F "file=@contract.pdf"
```

**GET `/api/cases/{case_id}/analysis`** - Get AI analysis
```bash
curl http://localhost:8000/api/cases/CASE_ABC123/analysis
```

**GET `/api/cases/{case_id}/judgment`** - Get AI judgment
```bash
curl http://localhost:8000/api/cases/CASE_ABC123/judgment
```

**POST `/api/cases/{case_id}/trigger-analysis`** - Manual analysis trigger
```bash
curl -X POST http://localhost:8000/api/cases/CASE_ABC123/trigger-analysis
```

---

## 🔍 Testing Checklist

### ✅ **Core Functionality**
- [ ] Homepage loads correctly with hero section
- [ ] "File a Case" form accepts all inputs
- [ ] File upload works (drag & drop and click)
- [ ] Case submission creates new case
- [ ] Case detail page displays all information
- [ ] AI analysis appears after case creation
- [ ] AI judgment is generated automatically
- [ ] Dashboard lists all cases
- [ ] Search functionality filters cases
- [ ] Status filter works correctly

### ✅ **UI/UX Testing**
- [ ] Responsive design works on different screen sizes
- [ ] Buttons have hover effects
- [ ] Loading states appear during operations
- [ ] Error messages display for invalid inputs
- [ ] Success notifications appear after actions
- [ ] Navigation between pages works smoothly

### ✅ **Data Persistence**
- [ ] Cases persist after page refresh
- [ ] Evidence files are stored correctly
- [ ] Analysis results are retained
- [ ] Judgment data is saved

---

## 📋 Sample Test Cases

### **Test Case 1: Freelance Payment Dispute**
- **Type:** Contract Dispute
- **Title:** "Unpaid Web Development Services"
- **Description:** "Client refused to pay $5,000 for completed website. Contract signed on Jan 1, 2025. Project delivered on time but client claims work is incomplete."
- **Evidence:** Upload contract PDF, email screenshots, project timeline

### **Test Case 2: E-commerce Refund**
- **Type:** E-commerce Dispute
- **Title:** "Damaged Product - Seller Refuses Refund"
- **Description:** "Ordered laptop on Dec 1, 2024. Received damaged item. Seller won't accept return despite 30-day return policy."
- **Evidence:** Order receipt, photos of damage, email correspondence

### **Test Case 3: Property Boundary Dispute**
- **Type:** Property Dispute
- **Title:** "Neighbor Built Fence on My Property"
- **Description:** "Neighbor constructed fence 2 feet into my property. Property survey confirms boundary line. Neighbor refuses to move fence."
- **Evidence:** Property survey document, photos, legal property deed

---

## 🐛 Expected Limitations (MVP)

This is a **demonstration MVP** with simulated AI. Expected limitations:

### **What Works:**
✅ Complete UI/UX workflow
✅ Case filing and management
✅ File upload and storage
✅ Dashboard with search/filter
✅ Data persistence in SQLite
✅ RESTful API with all endpoints

### **What's Simulated:**
⚠️ **AI Analysis** - Uses random generation (not real LLM)
⚠️ **Fraud Detection** - Random score generation
⚠️ **Legal Reasoning** - Template-based responses
⚠️ **Evidence Verification** - Simulated results

### **What's Missing:**
❌ User authentication (single-user demo)
❌ Payment processing
❌ Real LLM integration (GPT-4/Claude)
❌ Email notifications
❌ Export to PDF
❌ Blockchain timestamping
❌ Smart contract execution

---

## 🛑 How to Stop Servers

### Stop Both Servers:
```bash
# In the terminal where servers are running, press:
Ctrl + C
```

### Or kill processes manually:
```bash
# List running processes
ps aux | grep -E "uvicorn|vite"

# Kill backend server
kill <backend_pid>

# Kill frontend server
kill <frontend_pid>
```

---

## 📊 Testing Metrics to Observe

### **Performance:**
- Page load time: < 2 seconds
- Case submission: < 1 second
- AI analysis generation: 1-2 seconds (simulated)
- Dashboard rendering: < 1 second

### **Data Accuracy:**
- All input data persists correctly
- File uploads complete successfully
- Case status updates properly
- Search returns accurate results

### **User Experience:**
- Intuitive navigation flow
- Clear error messages
- Responsive design works
- Visual feedback on all actions

---

## 🚀 Next Steps After Testing

Once you've tested the MVP and identified what works well:

1. **Provide Feedback:** What features need improvement?
2. **Prioritize Development:** Which pending tasks are most critical?
3. **Real AI Integration:** Ready to integrate GPT-4/Claude?
4. **Authentication System:** Need multi-user support?
5. **Payment Processing:** Implement Stripe/Razorpay?

Refer to <filepath>PENDING_TASKS.md</filepath> for the complete 11-phase roadmap!

---

## 💡 Pro Testing Tips

1. **Test with real-world scenarios** - Use actual dispute examples
2. **Upload various file types** - PDFs, images, Word docs
3. **Try edge cases** - Empty forms, large files, special characters
4. **Test on multiple browsers** - Chrome, Firefox, Safari, Edge
5. **Check mobile responsiveness** - Use browser dev tools
6. **Monitor browser console** - Check for JavaScript errors
7. **Inspect network requests** - Verify API calls in Network tab

---

## 📞 Troubleshooting

### **Frontend not loading?**
```bash
# Check if frontend server is running
curl http://localhost:5173
```

### **Backend errors?**
```bash
# Check backend logs
tail -f /workspace/ai-judge-mvp/backend/logs.txt
```

### **Database issues?**
```bash
# Check SQLite database
sqlite3 /workspace/ai-judge-mvp/backend/cases.db ".tables"
```

---

**Happy Testing! 🎉**
