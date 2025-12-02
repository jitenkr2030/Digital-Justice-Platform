# AI Judge Platform - System Architecture

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                          USER INTERFACE                          │
│                     (React + TypeScript)                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────────┐   │
│  │   Home   │  │   File   │  │Dashboard │  │ Case Detail  │   │
│  │   Page   │  │   Case   │  │   Page   │  │     Page     │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────────┘   │
│                                                                   │
└───────────────────────────┬─────────────────────────────────────┘
                            │
                            │ HTTP/JSON
                            │
┌───────────────────────────▼─────────────────────────────────────┐
│                         API LAYER                                │
│                      (FastAPI REST)                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  POST /cases              GET /cases                             │
│  POST /cases/:id/evidence GET /cases/:id                         │
│  POST /cases/:id/analyze  GET /statistics                        │
│  POST /cases/:id/judge                                          │
│                                                                   │
└───────────────────────────┬─────────────────────────────────────┘
                            │
              ┌─────────────┼─────────────┐
              │             │             │
              ▼             ▼             ▼
    ┌──────────────┐ ┌───────────┐ ┌──────────────┐
    │   AI Engine  │ │ Database  │ │ File Storage │
    │  (Simulated) │ │  (SQLite) │ │   (Local)    │
    └──────────────┘ └───────────┘ └──────────────┘
```

## Data Flow - Case Lifecycle

```
┌──────────────────────────────────────────────────────────────────┐
│                      1. CASE FILING                               │
└──────────────────────────────────────────────────────────────────┘
                              │
                              ▼
                    User fills case form
                    Uploads evidence files
                              │
                              ▼
                    POST /api/cases
                              │
                              ▼
                    Create case in database
                    Store evidence files
                              │
                              ▼
                    Status: "Pending"
                              │
                              │
┌─────────────────────────────▼─────────────────────────────────────┐
│                      2. AI ANALYSIS                                │
└────────────────────────────────────────────────────────────────────┘
                              │
                              ▼
                    User clicks "Analyze"
                              │
                              ▼
                    POST /api/cases/:id/analyze
                              │
                              ▼
                    ┌─────────────────────┐
                    │ AI Analysis Engine  │
                    ├─────────────────────┤
                    │ • Timeline build    │
                    │ • Fraud scoring     │
                    │ • Issue extraction  │
                    │ • Evidence summary  │
                    └─────────────────────┘
                              │
                              ▼
                    Save analysis to DB
                              │
                              ▼
                    Status: "Under Analysis"
                              │
                              │
┌─────────────────────────────▼─────────────────────────────────────┐
│                      3. AI JUDGMENT                                │
└────────────────────────────────────────────────────────────────────┘
                              │
                              ▼
                    User clicks "Generate Judgment"
                              │
                              ▼
                    POST /api/cases/:id/judge
                              │
                              ▼
                    ┌─────────────────────┐
                    │  AI Judge Engine    │
                    ├─────────────────────┤
                    │ • Legal reasoning   │
                    │ • Precedent match   │
                    │ • Settlement calc   │
                    │ • Ruling decision   │
                    └─────────────────────┘
                              │
                              ▼
                    Save judgment to DB
                              │
                              ▼
                    Status: "Judgment Issued"
                              │
                              │
┌─────────────────────────────▼─────────────────────────────────────┐
│                      4. CASE RESOLUTION                            │
└────────────────────────────────────────────────────────────────────┘
                              │
                              ▼
                    Display full judgment
                    Show recommendation
                    Export options
```

## Database Schema

```
┌─────────────────────────────────────────────────────────────────┐
│                           CASES                                  │
├─────────────────────────────────────────────────────────────────┤
│ • id (PK)                                                        │
│ • case_number                                                    │
│ • category                                                       │
│ • claimant_name                                                  │
│ • claimant_email                                                 │
│ • respondent_name                                                │
│ • respondent_email                                               │
│ • description                                                    │
│ • dispute_amount                                                 │
│ • status (Pending/Under Analysis/Judgment Issued)               │
│ • created_at                                                     │
│ • updated_at                                                     │
└─────────────────────────────────────────────────────────────────┘
           │
           │ 1:N
           │
           ▼
┌─────────────────────────────────────────────────────────────────┐
│                          EVIDENCE                                │
├─────────────────────────────────────────────────────────────────┤
│ • id (PK)                                                        │
│ • case_id (FK)                                                   │
│ • file_name                                                      │
│ • file_path                                                      │
│ • file_type                                                      │
│ • uploaded_at                                                    │
└─────────────────────────────────────────────────────────────────┘

           │ (back to CASES)
           │ 1:1
           │
           ▼
┌─────────────────────────────────────────────────────────────────┐
│                         ANALYSIS                                 │
├─────────────────────────────────────────────────────────────────┤
│ • id (PK)                                                        │
│ • case_id (FK, UNIQUE)                                          │
│ • timeline (JSON)                                               │
│ • key_issues (JSON)                                             │
│ • fraud_score (0-100)                                           │
│ • evidence_summary                                              │
│ • created_at                                                     │
└─────────────────────────────────────────────────────────────────┘

           │ (back to CASES)
           │ 1:1
           │
           ▼
┌─────────────────────────────────────────────────────────────────┐
│                        JUDGMENTS                                 │
├─────────────────────────────────────────────────────────────────┤
│ • id (PK)                                                        │
│ • case_id (FK, UNIQUE)                                          │
│ • legal_reasoning                                               │
│ • precedents (JSON)                                             │
│ • recommendation                                                │
│ • ruling                                                         │
│ • confidence_score (70-100)                                     │
│ • judgment_type                                                 │
│ • created_at                                                     │
└─────────────────────────────────────────────────────────────────┘
```

## Component Architecture (Frontend)

```
App.tsx (Router)
    │
    ├── Header.tsx (Navigation)
    │
    ├── HomePage.tsx
    │   ├── Hero Section
    │   ├── Statistics Display
    │   ├── Features Grid
    │   ├── Case Types
    │   └── How It Works
    │
    ├── CaseFilingPage.tsx
    │   ├── Category Selector
    │   ├── Party Forms (Claimant/Respondent)
    │   ├── Description Textarea
    │   ├── File Upload Zone
    │   └── Submit Button
    │
    ├── DashboardPage.tsx
    │   ├── Search Bar
    │   ├── Status Filter
    │   └── Case Cards Grid
    │       └── Case Card Component
    │           ├── Case Number
    │           ├── Status Badge
    │           ├── Party Info
    │           └── Amount Display
    │
    └── CaseDetailPage.tsx
        ├── Case Overview Section
        │   ├── Party Details
        │   ├── Financial Info
        │   └── Timeline Info
        │
        ├── Evidence Gallery
        │   └── Evidence Cards
        │
        ├── AI Analysis Display
        │   ├── Fraud Score Bar
        │   ├── Evidence Summary
        │   ├── Timeline Events
        │   └── Key Issues List
        │
        └── AI Judgment Display
            ├── Ruling Banner
            ├── Legal Reasoning
            ├── Precedents List
            ├── Recommendation
            └── Export Buttons
```

## Technology Stack

```
┌─────────────────────────────────────────────────────────────────┐
│                        FRONTEND                                  │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  Core:           React 18, TypeScript 5.3                        │
│  Styling:        Tailwind CSS 3.3                               │
│  Build:          Vite 5.0                                        │
│  Routing:        React Router 6.20                              │
│  HTTP:           Axios 1.6                                       │
│  Icons:          Lucide React 0.294                             │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                        BACKEND                                   │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  Framework:      FastAPI 0.104                                  │
│  Server:         Uvicorn (ASGI)                                 │
│  Database:       SQLite 3                                        │
│  Validation:     Pydantic 2.5                                   │
│  Files:          python-multipart                               │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
```

## Production Architecture (Future)

```
                              ┌──────────────┐
                              │   CloudFront │
                              │     (CDN)    │
                              └──────┬───────┘
                                     │
                    ┌────────────────┴────────────────┐
                    │                                 │
                    ▼                                 ▼
           ┌─────────────────┐            ┌──────────────────┐
           │  S3 Static Site │            │   API Gateway    │
           │   (Frontend)    │            │                  │
           └─────────────────┘            └────────┬─────────┘
                                                    │
                                    ┌───────────────┼───────────────┐
                                    │               │               │
                                    ▼               ▼               ▼
                            ┌──────────┐   ┌──────────┐   ┌──────────┐
                            │  Lambda  │   │  Lambda  │   │  Lambda  │
                            │Instance 1│   │Instance 2│   │Instance 3│
                            └────┬─────┘   └────┬─────┘   └────┬─────┘
                                 │              │              │
                                 └──────────────┼──────────────┘
                                                │
                    ┌───────────────────────────┼───────────────────────┐
                    │                           │                       │
                    ▼                           ▼                       ▼
           ┌────────────────┐        ┌──────────────────┐    ┌──────────────┐
           │  RDS Postgres  │        │   S3 Storage     │    │  OpenAI API  │
           │  (Master + RR) │        │  (Evidence)      │    │  (AI Judge)  │
           └────────────────┘        └──────────────────┘    └──────────────┘
                    │
                    ▼
           ┌────────────────┐
           │  ElastiCache   │
           │    (Redis)     │
           └────────────────┘
```

## Security Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                     SECURITY LAYERS                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  Layer 1: Network                                                │
│  ├── HTTPS/TLS encryption                                        │
│  ├── CloudFlare DDoS protection                                  │
│  └── WAF (Web Application Firewall)                             │
│                                                                   │
│  Layer 2: Application                                            │
│  ├── JWT authentication                                          │
│  ├── Rate limiting                                               │
│  ├── CORS configuration                                          │
│  └── Input sanitization                                          │
│                                                                   │
│  Layer 3: Data                                                   │
│  ├── Database encryption at rest                                 │
│  ├── File encryption (S3 SSE)                                    │
│  ├── Secure password hashing                                     │
│  └── API key management                                          │
│                                                                   │
│  Layer 4: Monitoring                                             │
│  ├── Audit logging                                               │
│  ├── Intrusion detection                                         │
│  ├── Error tracking (Sentry)                                     │
│  └── Access logs                                                 │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
```

## Deployment Pipeline

```
Developer
    │
    │ git push
    │
    ▼
┌───────────────┐
│  GitHub Repo  │
└───────┬───────┘
        │
        │ webhook
        │
        ▼
┌────────────────────┐
│  GitHub Actions    │
│  (CI/CD Pipeline)  │
├────────────────────┤
│ 1. Run tests       │
│ 2. Build frontend  │
│ 3. Build backend   │
│ 4. Deploy to staging│
│ 5. Run E2E tests   │
│ 6. Deploy to prod  │
└────────┬───────────┘
         │
         │
    ┌────┴────┐
    │         │
    ▼         ▼
┌────────┐ ┌──────────┐
│ Heroku │ │ Netlify  │
│Backend │ │Frontend  │
└────────┘ └──────────┘
    │           │
    │           │
    ▼           ▼
  LIVE      LIVE SITE
  API
```

---

**Diagram Notes**:
- All arrows represent data flow direction
- PK = Primary Key, FK = Foreign Key
- RR = Read Replica
- Components are horizontally scalable
- Future architecture uses AWS services (can substitute Azure/GCP)

---

**Author**: MiniMax Agent  
**Last Updated**: November 2025
