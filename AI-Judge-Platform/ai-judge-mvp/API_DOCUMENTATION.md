# API Documentation

## Base URL

```
http://localhost:8000/api
```

## Authentication

**Current MVP**: No authentication required  
**Production**: JWT Bearer token required in headers

```
Authorization: Bearer <token>
```

---

## Endpoints

### 1. Create Case

**POST** `/cases`

Create a new dispute case.

**Request Body**:
```json
{
  "category": "Contract",
  "claimant_name": "John Smith",
  "claimant_email": "john@email.com",
  "respondent_name": "ABC Corporation",
  "respondent_email": "contact@abc.com",
  "description": "Detailed description of the dispute...",
  "dispute_amount": 5000.00
}
```

**Response** (201 Created):
```json
{
  "id": "uuid-here",
  "case_number": "CNT-12345678",
  "category": "Contract",
  "claimant_name": "John Smith",
  "claimant_email": "john@email.com",
  "respondent_name": "ABC Corporation",
  "respondent_email": "contact@abc.com",
  "description": "Detailed description of the dispute...",
  "dispute_amount": 5000.00,
  "status": "Pending",
  "created_at": "2025-11-18T19:07:37.123Z",
  "updated_at": "2025-11-18T19:07:37.123Z"
}
```

**Categories**:
- `Contract`
- `E-commerce`
- `Property`
- `Family`
- `Business`
- `Fraud`
- `Cross-border`

---

### 2. Get All Cases

**GET** `/cases?status=<optional>`

Retrieve all cases, optionally filtered by status.

**Query Parameters**:
- `status` (optional): `Pending`, `Under Analysis`, `Judgment Issued`

**Response** (200 OK):
```json
[
  {
    "id": "uuid-1",
    "case_number": "CNT-12345678",
    "category": "Contract",
    "claimant_name": "John Smith",
    "status": "Pending",
    "dispute_amount": 5000.00,
    "created_at": "2025-11-18T19:07:37.123Z",
    ...
  },
  ...
]
```

---

### 3. Get Case Details

**GET** `/cases/{case_id}`

Get complete case information including evidence, analysis, and judgment.

**Response** (200 OK):
```json
{
  "id": "uuid-here",
  "case_number": "CNT-12345678",
  "category": "Contract",
  "claimant_name": "John Smith",
  "claimant_email": "john@email.com",
  "respondent_name": "ABC Corporation",
  "respondent_email": "contact@abc.com",
  "description": "Detailed description...",
  "dispute_amount": 5000.00,
  "status": "Judgment Issued",
  "created_at": "2025-11-18T19:07:37.123Z",
  "updated_at": "2025-11-18T19:15:42.456Z",
  
  "evidence": [
    {
      "id": "evidence-uuid",
      "case_id": "uuid-here",
      "file_name": "contract.pdf",
      "file_path": "uploads/uuid.pdf",
      "file_type": "application/pdf",
      "uploaded_at": "2025-11-18T19:08:00.000Z"
    }
  ],
  
  "analysis": {
    "id": "analysis-uuid",
    "case_id": "uuid-here",
    "timeline": "[{\"date\":\"2025-10-15\",\"event\":\"Agreement\",\"source\":\"Contract\"}]",
    "key_issues": "[\"Breach of contract\",\"Payment dispute\"]",
    "fraud_score": 15,
    "evidence_summary": "Documents appear authentic...",
    "created_at": "2025-11-18T19:10:00.000Z"
  },
  
  "judgment": {
    "id": "judgment-uuid",
    "case_id": "uuid-here",
    "legal_reasoning": "Upon review of the contract terms...",
    "precedents": "[\"Smith v. Jones (2024)\",\"Digital Commerce Act\"]",
    "recommendation": "Respondent should pay $4,250...",
    "ruling": "RULING IN FAVOR OF CLAIMANT",
    "confidence_score": 82,
    "judgment_type": "Non-binding Recommendation",
    "created_at": "2025-11-18T19:15:00.000Z"
  }
}
```

---

### 4. Upload Evidence

**POST** `/cases/{case_id}/evidence`

Upload evidence file for a case.

**Content-Type**: `multipart/form-data`

**Form Data**:
- `file`: File to upload (PDF, images, documents)

**Response** (200 OK):
```json
{
  "id": "evidence-uuid",
  "filename": "contract.pdf",
  "status": "uploaded"
}
```

**Supported File Types**:
- Documents: PDF, DOC, DOCX, TXT
- Images: JPG, PNG, GIF, WEBP
- Archives: ZIP
- Max size: 10MB per file (configurable)

---

### 5. Analyze Case

**POST** `/cases/{case_id}/analyze`

Trigger AI analysis for a case.

**Response** (200 OK):
```json
{
  "status": "analysis_complete",
  "analysis_id": "analysis-uuid"
}
```

**Side Effects**:
- Case status changes to `"Under Analysis"`
- Creates analysis record with:
  - Timeline of events
  - Key issues identified
  - Fraud risk score (0-100)
  - Evidence summary

---

### 6. Generate Judgment

**POST** `/cases/{case_id}/judge`

Generate AI judgment for an analyzed case.

**Prerequisites**: Case must have analysis completed

**Response** (200 OK):
```json
{
  "status": "judgment_issued",
  "judgment_id": "judgment-uuid"
}
```

**Side Effects**:
- Case status changes to `"Judgment Issued"`
- Creates judgment record with:
  - Legal reasoning
  - Applicable precedents
  - Settlement recommendation
  - Final ruling
  - Confidence score

**Error** (400 Bad Request):
```json
{
  "detail": "Case must be analyzed before judgment"
}
```

---

### 7. Get Statistics

**GET** `/statistics`

Get platform-wide statistics.

**Response** (200 OK):
```json
{
  "total_cases": 42,
  "pending": 8,
  "under_analysis": 5,
  "resolved": 29,
  "categories": [
    {
      "category": "Contract",
      "count": 15
    },
    {
      "category": "E-commerce",
      "count": 10
    },
    ...
  ]
}
```

---

## Error Responses

### 404 Not Found
```json
{
  "detail": "Case not found"
}
```

### 400 Bad Request
```json
{
  "detail": "Validation error message"
}
```

### 500 Internal Server Error
```json
{
  "detail": "Internal server error description"
}
```

---

## Data Models

### Case Status Flow

```
Pending → Under Analysis → Judgment Issued
```

### Timeline Event Object

```json
{
  "date": "2025-11-18",
  "event": "Event description",
  "source": "Evidence source"
}
```

### Fraud Score

- **0-30**: Low risk (green)
- **31-70**: Medium risk (yellow)
- **71-100**: High risk (red)

### Confidence Score

- **70-79**: Moderate confidence
- **80-89**: High confidence
- **90-100**: Very high confidence

---

## Integration Examples

### Python

```python
import requests

# Create case
response = requests.post(
    "http://localhost:8000/api/cases",
    json={
        "category": "Contract",
        "claimant_name": "John Smith",
        "claimant_email": "john@email.com",
        "respondent_name": "ABC Corp",
        "respondent_email": "contact@abc.com",
        "description": "Payment dispute...",
        "dispute_amount": 5000.00
    }
)
case = response.json()
case_id = case["id"]

# Upload evidence
with open("contract.pdf", "rb") as f:
    files = {"file": f}
    requests.post(
        f"http://localhost:8000/api/cases/{case_id}/evidence",
        files=files
    )

# Analyze
requests.post(f"http://localhost:8000/api/cases/{case_id}/analyze")

# Generate judgment
requests.post(f"http://localhost:8000/api/cases/{case_id}/judge")

# Get full details
case_details = requests.get(
    f"http://localhost:8000/api/cases/{case_id}"
).json()
```

### JavaScript/TypeScript

```javascript
// Create case
const response = await fetch('http://localhost:8000/api/cases', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    category: 'Contract',
    claimant_name: 'John Smith',
    claimant_email: 'john@email.com',
    respondent_name: 'ABC Corp',
    respondent_email: 'contact@abc.com',
    description: 'Payment dispute...',
    dispute_amount: 5000.00
  })
});
const case = await response.json();

// Upload evidence
const formData = new FormData();
formData.append('file', fileInput.files[0]);

await fetch(`http://localhost:8000/api/cases/${case.id}/evidence`, {
  method: 'POST',
  body: formData
});

// Analyze and judge
await fetch(`http://localhost:8000/api/cases/${case.id}/analyze`, {
  method: 'POST'
});

await fetch(`http://localhost:8000/api/cases/${case.id}/judge`, {
  method: 'POST'
});
```

### cURL

```bash
# Create case
curl -X POST http://localhost:8000/api/cases \
  -H "Content-Type: application/json" \
  -d '{
    "category": "Contract",
    "claimant_name": "John Smith",
    "claimant_email": "john@email.com",
    "respondent_name": "ABC Corp",
    "respondent_email": "contact@abc.com",
    "description": "Payment dispute...",
    "dispute_amount": 5000.00
  }'

# Upload evidence
curl -X POST http://localhost:8000/api/cases/{case_id}/evidence \
  -F "file=@contract.pdf"

# Analyze
curl -X POST http://localhost:8000/api/cases/{case_id}/analyze

# Generate judgment
curl -X POST http://localhost:8000/api/cases/{case_id}/judge

# Get details
curl http://localhost:8000/api/cases/{case_id}
```

---

## Rate Limiting (Production)

**Current MVP**: No rate limiting  
**Production**: 
- 100 requests per minute per IP
- 1000 requests per hour per authenticated user
- Burst allowance: 20 requests

---

## Webhooks (Future)

Subscribe to case events:
- `case.created`
- `case.analyzed`
- `judgment.issued`
- `status.changed`

---

## SDK Libraries (Future)

Official SDKs planned for:
- Python
- JavaScript/TypeScript
- Ruby
- PHP
- Java

---

## Interactive API Docs

Visit http://localhost:8000/docs for interactive Swagger/OpenAPI documentation where you can:
- Test all endpoints
- View request/response schemas
- Generate code examples
- Download OpenAPI spec

---

**Author**: MiniMax Agent  
**Version**: 1.0.0  
**Last Updated**: November 2025
