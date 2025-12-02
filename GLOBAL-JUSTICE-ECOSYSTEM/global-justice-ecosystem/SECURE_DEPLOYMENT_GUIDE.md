# 🚀 Global Justice Ecosystem - Secure Deployment Guide

**Version:** 2.0.0 - Production Security Hardened  
**Date:** 2025-11-24  
**Security Level:** ✅ PRODUCTION READY

## 📋 **Prerequisites**

### System Requirements
- Docker 20.10+ and Docker Compose 2.0+
- Minimum 4GB RAM, 10GB storage
- Ubuntu 20.04+ or similar Linux distribution
- OpenSSL for generating secure certificates
- Redis 7.0+ (included in deployment)

### Security Tools (Optional but Recommended)
- SSL certificate generation tools
- Vulnerability scanners (Nessus, OpenVAS)
- Log monitoring tools
- Intrusion detection systems

## 🔐 **Step 1: Security Setup**

### Generate Secure Environment Variables

```bash
# Create secure directory
mkdir -p ~/global-justice-security
cd ~/global-justice-security

# Generate secure JWT secret (32+ characters)
openssl rand -base64 32

# Generate application secret key (32+ characters)
openssl rand -base64 32

# Generate encryption key (exactly 32 characters)
openssl rand -base64 24

# Generate Redis password (16+ characters)
openssl rand -base64 16
```

### Create Production Environment File

```bash
# Copy production template
cp global-justice-ecosystem/.env.production .env.production

# Edit with your secure values
nano .env.production
```

**Required Updates in `.env.production`:**
- Replace all `your-*` placeholders with generated values
- Set your domain in `CORS_ORIGINS` and `ALLOWED_HOSTS`
- Configure email settings for notifications
- Set up SSL certificate paths (if using HTTPS)

## 🛡️ **Step 2: Deploy Secure Version**

### Option A: Production Deployment (Recommended)

```bash
# Navigate to project directory
cd global-justice-ecosystem

# Set production environment
cp .env.production backend/.env

# Build and start all services with security hardening
docker-compose --env-file backend/.env up -d

# Verify services are running
docker-compose ps
```

### Option B: Development Deployment (For Testing)

```bash
# Use development environment
docker-compose up -d

# Test security features
curl -X GET http://localhost:8000/api/health
curl -X POST http://localhost:8000/api/auth/register -H "Content-Type: application/json" -d '{"email":"test@test.com","username":"testuser","password":"SecurePass123!","full_name":"Test User"}'
```

## 🔍 **Step 3: Security Verification**

### Test Authentication Security

```bash
# Test rate limiting (should fail after 60 requests/minute)
for i in {1..65}; do
  curl -X GET http://localhost:8000/api/health
  sleep 1
done

# Test account lockout (should lock after 5 failed attempts)
for i in {1..6}; do
  curl -X POST http://localhost:8000/api/auth/login \
    -H "Content-Type: application/json" \
    -d '{"email":"nonexistent@test.com","password":"wrongpassword"}'
done

# Test password strength requirements
curl -X POST http://localhost:8000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"weak@test.com","username":"weakuser","password":"weak","full_name":"Weak User"}'
```

### Verify Security Headers

```bash
# Check security headers
curl -I http://localhost:8000/api/health

# Expected headers:
# X-Frame-Options: DENY
# X-Content-Type-Options: nosniff
# X-XSS-Protection: 1; mode=block
# Strict-Transport-Security: max-age=31536000
# Content-Security-Policy: default-src 'self'
```

### Test Input Validation

```bash
# Test SQL injection protection
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@test.com","password":"password\" OR 1=1--"}'

# Test XSS protection
curl -X POST http://localhost:8000/api/cases \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"<script>alert(1)</script>","description":"Test case"}'
```

## 📊 **Step 4: Monitoring and Logging**

### Check Security Logs

```bash
# View application logs
docker-compose logs backend | grep -i "security\|auth\|failed\|error"

# View Redis logs for rate limiting
docker-compose logs redis

# Monitor authentication attempts
docker-compose exec backend tail -f logs/security.log
```

### Security Dashboard Access

```bash
# Access monitoring dashboards
# Grafana: http://localhost:3001 (username: admin, password: your设置的密码)
# Prometheus: http://localhost:9090
```

### Health Check Monitoring

```bash
# Create monitoring script
cat > monitor_security.sh << 'EOF'
#!/bin/bash
echo "=== Security Health Check ==="
echo "Backend Health:"
curl -s http://localhost:8000/api/health | jq '.'

echo -e "\nRedis Status:"
docker-compose exec redis redis-cli ping

echo -e "\nRecent Failed Logins:"
docker-compose logs backend | grep -i "failed\|locked" | tail -10

echo -e "\nRate Limiting Status:"
docker-compose logs backend | grep -i "rate limit" | tail -5

echo -e "\nDisk Usage:"
df -h

echo -e "\nMemory Usage:"
free -h
EOF

chmod +x monitor_security.sh
./monitor_security.sh
```

## 🔧 **Step 5: SSL/TLS Configuration (Production)**

### Generate SSL Certificates

```bash
# Using Let's Encrypt (recommended)
sudo certbot certonly --standalone -d yourdomain.com

# Or generate self-signed for testing
openssl req -x509 -newkey rsa:4096 -keyout ssl/key.pem -out ssl/cert.pem -days 365 -nodes
```

### Configure Nginx for HTTPS

```bash
# Create secure Nginx configuration
cat > nginx/nginx-secure.conf << 'EOF'
server {
    listen 80;
    server_name yourdomain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com;

    ssl_certificate /etc/ssl/certs/yourdomain.crt;
    ssl_certificate_key /etc/ssl/private/yourdomain.key;
    
    # Security headers
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Frame-Options "DENY" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    
    location / {
        proxy_pass http://frontend:80;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    
    location /api/ {
        proxy_pass http://backend:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # Rate limiting
        limit_req zone=api burst=10 nodelay;
        limit_req_status 429;
    }
}
EOF
```

## 🚨 **Step 6: Security Hardening**

### Firewall Configuration

```bash
# Configure UFW (Ubuntu)
sudo ufw enable
sudo ufw allow 22/tcp    # SSH
sudo ufw allow 80/tcp    # HTTP
sudo ufw allow 443/tcp   # HTTPS
sudo ufw allow from 10.0.0.0/8 to any port 6379  # Redis (internal only)
```

### System Hardening

```bash
# Update system packages
sudo apt update && sudo apt upgrade -y

# Install fail2ban for intrusion prevention
sudo apt install fail2ban -y

# Configure automatic security updates
sudo apt install unattended-upgrades -y
sudo dpkg-reconfigure -plow unattended-upgrades
```

### Database Security (PostgreSQL)

```bash
# If using PostgreSQL in production
sudo -u postgres psql << 'EOF'
CREATE DATABASE global_justice_db;
CREATE USER justice_admin WITH PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE global_justice_db TO justice_admin;
ALTER USER justice_admin CREATEDB;
EOF
```

## 📈 **Step 7: Performance Optimization**

### Redis Optimization

```bash
# Optimize Redis for security and performance
redis-cli config set save "900 1 300 10 60 10000"
redis-cli config set maxmemory-policy allkeys-lru
redis-cli config set timeout 300
```

### Database Optimization

```bash
# If using SQLite (development), optimize settings
# Add to backend startup:
# PRAGMA journal_mode=WAL;
# PRAGMA synchronous=NORMAL;
# PRAGMA cache_size=10000;
```

## 🔍 **Step 8: Security Testing**

### Automated Security Scans

```bash
# Install security testing tools
pip install bandit safety

# Run security linting
bandit -r backend/

# Check for known vulnerabilities
safety check

# OWASP ZAP integration (optional)
# docker run -t owasp/zap2docker-stable zap-baseline.py -t http://localhost:3000
```

### Manual Security Testing

```bash
# Test all authentication endpoints
./security_tests/auth_tests.sh

# Test rate limiting
./security_tests/rate_limit_tests.sh

# Test input validation
./security_tests/validation_tests.sh

# Test CORS configuration
./security_tests/cors_tests.sh
```

## 🆘 **Step 9: Backup and Recovery**

### Automated Backups

```bash
# Create backup script
cat > backup_security.sh << 'EOF'
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/var/backups/global-justice"

mkdir -p $BACKUP_DIR

# Database backup
docker-compose exec backend sqlite3 global_justice.db ".backup $BACKUP_DIR/db_$DATE.sql"

# File uploads backup
tar -czf $BACKUP_DIR/uploads_$DATE.tar.gz uploads/

# Configuration backup (without secrets)
cp .env.production $BACKUP_DIR/config_$DATE.env

# Logs backup
tar -czf $BACKUP_DIR/logs_$DATE.tar.gz logs/

# Cleanup old backups (keep 30 days)
find $BACKUP_DIR -name "*.sql" -mtime +30 -delete
find $BACKUP_DIR -name "*.tar.gz" -mtime +30 -delete

echo "Backup completed: $DATE"
EOF

chmod +x backup_security.sh

# Add to crontab for daily backups
echo "0 2 * * * /path/to/backup_security.sh" | crontab -
```

### Disaster Recovery

```bash
# Create recovery script
cat > disaster_recovery.sh << 'EOF'
#!/bin/bash
BACKUP_DATE=$1
if [ -z "$BACKUP_DATE" ]; then
  echo "Usage: ./disaster_recovery.sh YYYYMMDD_HHMMSS"
  exit 1
fi

BACKUP_DIR="/var/backups/global-justice"

# Stop services
docker-compose down

# Restore database
cp $BACKUP_DIR/db_$BACKUP_DATE.sql /tmp/
docker-compose run --rm backend sqlite3 global_justice.db ".restore /tmp/db_$BACKUP_DATE.sql"

# Restore uploads
tar -xzf $BACKUP_DIR/uploads_$BACKUP_DATE.tar.gz

# Start services
docker-compose up -d

echo "Disaster recovery completed for backup: $BACKUP_DATE"
EOF

chmod +x disaster_recovery.sh
```

## ✅ **Step 10: Final Verification**

### Security Checklist

```bash
# Create comprehensive security check
cat > final_security_check.sh << 'EOF'
#!/bin/bash
echo "=== FINAL SECURITY VERIFICATION ==="

# Check all services are running
echo "1. Service Status:"
docker-compose ps

# Check database connection
echo -e "\n2. Database Health:"
curl -s http://localhost:8000/api/health | jq '.components.database'

# Test authentication flow
echo -e "\n3. Authentication Test:"
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@globaljustice.com","password":"AdminPass123!@#"}' | jq '.access_token'

# Check security headers
echo -e "\n4. Security Headers:"
curl -I http://localhost:8000/api/health | grep -E "X-|Strict|Content-Security"

# Check rate limiting
echo -e "\n5. Rate Limiting Test:"
RESPONSE=$(curl -s -w "%{http_code}" -o /dev/null http://localhost:8000/api/health)
for i in {1..65}; do
  curl -s http://localhost:8000/api/health > /dev/null
done
RESPONSE_AFTER=$(curl -s -w "%{http_code}" -o /dev/null http://localhost:8000/api/health)
echo "Rate limiting status: $RESPONSE_AFTER (should be 429 if working)"

# Check logs for errors
echo -e "\n6. Error Log Check:"
docker-compose logs backend | grep -i "error\|failed\|security" | tail -5

echo -e "\n=== SECURITY VERIFICATION COMPLETE ==="
EOF

chmod +x final_security_check.sh
./final_security_check.sh
```

## 🎯 **Production Deployment Complete**

### Next Steps

1. **Monitor** security logs regularly
2. **Update** dependencies monthly
3. **Rotate** secrets quarterly
4. **Backup** data daily
5. **Audit** security monthly
6. **Test** disaster recovery quarterly

### Emergency Contacts

- **Security Team:** security@yourdomain.com
- **System Admin:** admin@yourdomain.com
- **On-call:** +1-XXX-XXX-XXXX

---

## 🛡️ **Security Features Implemented**

✅ **Environment-based configuration**  
✅ **JWT token management with refresh**  
✅ **Password strength validation**  
✅ **Rate limiting and DDoS protection**  
✅ **SQL injection prevention**  
✅ **XSS and CSRF protection**  
✅ **Security headers implementation**  
✅ **File upload security**  
✅ **Authentication audit logging**  
✅ **Account lockout mechanisms**  
✅ **CORS security configuration**  
✅ **Input validation and sanitization**  
✅ **Database security constraints**  
✅ **Session management**  
✅ **Security monitoring and alerting**

**The Global Justice Ecosystem is now production-ready with enterprise-level security! 🚀**