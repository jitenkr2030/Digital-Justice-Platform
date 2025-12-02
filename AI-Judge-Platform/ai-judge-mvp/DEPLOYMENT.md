# Deployment Guide

## 🚀 Cloud Deployment Options

This guide covers deploying the AI Judge Platform to various cloud platforms.

---

## Option 1: Heroku (Easiest)

### Prerequisites
- Heroku account
- Heroku CLI installed

### Backend Deployment

1. **Create Heroku app**:
```bash
cd backend
heroku create ai-judge-backend
```

2. **Add Procfile**:
```bash
echo "web: uvicorn main:app --host=0.0.0.0 --port=\$PORT" > Procfile
```

3. **Deploy**:
```bash
git init
git add .
git commit -m "Initial commit"
heroku git:remote -a ai-judge-backend
git push heroku main
```

4. **Set environment variables**:
```bash
heroku config:set DATABASE_URL=<postgres-url>
heroku config:set AWS_S3_BUCKET=<bucket-name>
```

### Frontend Deployment

1. **Update API URL** in `frontend/src/api.ts`:
```typescript
const API_BASE_URL = 'https://ai-judge-backend.herokuapp.com/api';
```

2. **Deploy to Netlify/Vercel**:
```bash
cd frontend
npm run build
# Upload dist/ folder to Netlify or use CLI
netlify deploy --prod --dir=dist
```

---

## Option 2: AWS (Production-Ready)

### Architecture

```
Users → CloudFront → S3 (Frontend)
     → API Gateway → Lambda (Backend) → RDS PostgreSQL
                                      → S3 (Files)
```

### Backend on AWS Lambda

1. **Create requirements.txt with serverless**:
```bash
pip install mangum
```

2. **Wrap FastAPI app** in `main.py`:
```python
from mangum import Mangum

# ... existing FastAPI code ...

handler = Mangum(app)
```

3. **Deploy with Serverless Framework**:
```yaml
# serverless.yml
service: ai-judge-backend

provider:
  name: aws
  runtime: python3.9
  region: us-east-1

functions:
  api:
    handler: main.handler
    events:
      - http:
          path: /{proxy+}
          method: ANY
```

```bash
serverless deploy
```

### Frontend on S3 + CloudFront

1. **Build frontend**:
```bash
cd frontend
npm run build
```

2. **Upload to S3**:
```bash
aws s3 sync dist/ s3://ai-judge-frontend
```

3. **Create CloudFront distribution**:
```bash
aws cloudfront create-distribution \
  --origin-domain-name ai-judge-frontend.s3.amazonaws.com
```

### Database: RDS PostgreSQL

```bash
aws rds create-db-instance \
  --db-instance-identifier ai-judge-db \
  --db-instance-class db.t3.micro \
  --engine postgres \
  --master-username admin \
  --master-user-password <secure-password> \
  --allocated-storage 20
```

---

## Option 3: Docker + Kubernetes

### Dockerfile (Backend)

```dockerfile
# backend/Dockerfile
FROM python:3.9-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 8000

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### Dockerfile (Frontend)

```dockerfile
# frontend/Dockerfile
FROM node:18-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
```

### Docker Compose

```yaml
# docker-compose.yml
version: '3.8'

services:
  backend:
    build: ./backend
    ports:
      - "8000:8000"
    environment:
      - DATABASE_URL=postgresql://user:pass@db:5432/ai_judge
    depends_on:
      - db
    volumes:
      - ./uploads:/app/uploads

  frontend:
    build: ./frontend
    ports:
      - "80:80"
    depends_on:
      - backend

  db:
    image: postgres:14
    environment:
      - POSTGRES_DB=ai_judge
      - POSTGRES_USER=user
      - POSTGRES_PASSWORD=password
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```

**Deploy**:
```bash
docker-compose up -d
```

### Kubernetes Deployment

```yaml
# k8s/deployment.yml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: ai-judge-backend
spec:
  replicas: 3
  selector:
    matchLabels:
      app: backend
  template:
    metadata:
      labels:
        app: backend
    spec:
      containers:
      - name: backend
        image: your-registry/ai-judge-backend:latest
        ports:
        - containerPort: 8000
        env:
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: db-secret
              key: url
---
apiVersion: v1
kind: Service
metadata:
  name: backend-service
spec:
  type: LoadBalancer
  ports:
  - port: 80
    targetPort: 8000
  selector:
    app: backend
```

**Deploy to Kubernetes**:
```bash
kubectl apply -f k8s/
```

---

## Option 4: Google Cloud Platform

### Backend on Cloud Run

```bash
# Build and push image
gcloud builds submit --tag gcr.io/PROJECT_ID/ai-judge-backend

# Deploy to Cloud Run
gcloud run deploy ai-judge-backend \
  --image gcr.io/PROJECT_ID/ai-judge-backend \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated
```

### Frontend on Firebase Hosting

```bash
cd frontend
npm run build

firebase init hosting
firebase deploy
```

### Database: Cloud SQL

```bash
gcloud sql instances create ai-judge-db \
  --database-version=POSTGRES_14 \
  --tier=db-f1-micro \
  --region=us-central1
```

---

## Option 5: Azure

### Backend on Azure App Service

```bash
az webapp up \
  --name ai-judge-backend \
  --runtime "PYTHON:3.9" \
  --sku B1
```

### Frontend on Azure Static Web Apps

```bash
cd frontend
npm run build

az staticwebapp create \
  --name ai-judge-frontend \
  --resource-group ai-judge-rg \
  --source dist/
```

### Database: Azure Database for PostgreSQL

```bash
az postgres server create \
  --name ai-judge-db \
  --resource-group ai-judge-rg \
  --sku-name B_Gen5_1 \
  --storage-size 5120
```

---

## Environment Variables

### Backend (.env)

```bash
# Database
DATABASE_URL=postgresql://user:pass@host:5432/dbname

# AWS S3 (for file storage)
AWS_ACCESS_KEY_ID=your_key
AWS_SECRET_ACCESS_KEY=your_secret
AWS_S3_BUCKET=ai-judge-evidence

# AI APIs (future)
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...

# Email (future)
SENDGRID_API_KEY=SG...

# Stripe (future)
STRIPE_SECRET_KEY=sk_live_...
STRIPE_PUBLISHABLE_KEY=pk_live_...

# Security
SECRET_KEY=your-secret-key-here
ALLOWED_ORIGINS=https://yourdomain.com
```

### Frontend (.env)

```bash
VITE_API_BASE_URL=https://your-backend-url.com/api
VITE_STRIPE_PUBLISHABLE_KEY=pk_live_...
```

---

## SSL/HTTPS Setup

### Let's Encrypt (Free)

```bash
# Install certbot
sudo apt-get install certbot python3-certbot-nginx

# Get certificate
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Auto-renewal (add to crontab)
0 12 * * * /usr/bin/certbot renew --quiet
```

### CloudFlare (Recommended)

1. Add domain to CloudFlare
2. Update nameservers
3. Enable "Always Use HTTPS"
4. Enable "Auto Minify"
5. Set SSL/TLS to "Full (strict)"

---

## Monitoring & Logging

### Sentry (Error Tracking)

```bash
# Backend
pip install sentry-sdk[fastapi]
```

```python
# main.py
import sentry_sdk

sentry_sdk.init(
    dsn="https://...@sentry.io/...",
    traces_sample_rate=1.0,
)
```

### DataDog / New Relic

Follow platform-specific integration guides.

---

## CI/CD Pipeline

### GitHub Actions

```yaml
# .github/workflows/deploy.yml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy-backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Deploy to Heroku
        uses: akhileshns/heroku-deploy@v3.12.12
        with:
          heroku_api_key: ${{secrets.HEROKU_API_KEY}}
          heroku_app_name: "ai-judge-backend"
          heroku_email: "your@email.com"
          appdir: "backend"

  deploy-frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Build
        run: |
          cd frontend
          npm install
          npm run build
      
      - name: Deploy to Netlify
        uses: netlify/actions/cli@master
        with:
          args: deploy --prod --dir=frontend/dist
        env:
          NETLIFY_SITE_ID: ${{ secrets.NETLIFY_SITE_ID }}
          NETLIFY_AUTH_TOKEN: ${{ secrets.NETLIFY_AUTH_TOKEN }}
```

---

## Database Migration

### From SQLite to PostgreSQL

```bash
# Export data
sqlite3 ai_judge.db .dump > dump.sql

# Import to PostgreSQL (after cleanup)
psql -U username -d ai_judge < dump.sql
```

### Using Alembic (Recommended)

```bash
pip install alembic

# Initialize
alembic init migrations

# Create migration
alembic revision --autogenerate -m "initial schema"

# Apply migration
alembic upgrade head
```

---

## Performance Optimization

### Caching (Redis)

```python
# Add to backend
import redis

cache = redis.Redis(host='localhost', port=6379, db=0)

@app.get("/api/cases")
async def get_cases():
    cached = cache.get("cases")
    if cached:
        return json.loads(cached)
    
    cases = await fetch_cases()
    cache.setex("cases", 300, json.dumps(cases))
    return cases
```

### CDN Configuration

- **CloudFlare**: Cache static assets, enable Brotli compression
- **CloudFront**: Set TTL for assets, enable GZIP
- **Fastly**: Configure edge caching rules

---

## Security Checklist

- [ ] HTTPS enabled
- [ ] Environment variables secured
- [ ] Database credentials rotated
- [ ] Rate limiting implemented
- [ ] CORS configured properly
- [ ] SQL injection protection (parameterized queries)
- [ ] XSS protection (input sanitization)
- [ ] CSRF tokens implemented
- [ ] File upload validation
- [ ] API authentication (JWT)
- [ ] Security headers set
- [ ] DDoS protection enabled
- [ ] Regular security audits

---

## Scaling Strategies

### Horizontal Scaling

- Load balancer (Nginx, AWS ALB)
- Multiple backend instances
- Database read replicas
- CDN for static assets

### Vertical Scaling

- Upgrade server specs
- Optimize database queries
- Add indexes
- Implement caching

### Auto-scaling

```yaml
# AWS Auto Scaling
aws autoscaling create-auto-scaling-group \
  --auto-scaling-group-name ai-judge-asg \
  --min-size 2 \
  --max-size 10 \
  --desired-capacity 3
```

---

## Backup Strategy

### Database Backups

```bash
# Automated daily backups
0 2 * * * pg_dump ai_judge > /backups/ai_judge_$(date +\%Y\%m\%d).sql
```

### File Storage Backups

- Enable S3 versioning
- Cross-region replication
- Glacier for long-term storage

---

## Cost Estimation

### Small Scale (< 1000 cases/month)

- **Heroku**: $25-50/month
- **Netlify**: Free - $20/month
- **PostgreSQL**: $10-25/month
- **Total**: ~$50-100/month

### Medium Scale (1000-10000 cases/month)

- **AWS**: $200-500/month
- **CloudFlare**: $20/month
- **RDS**: $100-200/month
- **Total**: ~$400-800/month

### Large Scale (10000+ cases/month)

- **AWS**: $1000-5000/month
- **Database**: $500-1000/month
- **AI APIs**: $1000-10000/month
- **Total**: $2500-15000/month

---

**Author**: MiniMax Agent  
**Last Updated**: November 2025
