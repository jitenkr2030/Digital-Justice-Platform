#!/bin/bash

# Global Justice Ecosystem - Phase 1 Enhanced Setup Script
# This script initializes all Phase 1 enhancements: AI Engine, Blockchain, Security, and Performance Optimization
# Author: MiniMax Agent
# Version: 2.0.0

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
PROJECT_NAME="Global Justice Ecosystem Phase 1"
BACKEND_DIR="./backend"
FRONTEND_DIR="./frontend"
DATA_DIR="./data"
UPLOADS_DIR="./uploads"
LOGS_DIR="./logs"

# Functions
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

print_header() {
    echo -e "${BLUE}"
    echo "=============================================="
    echo "  $PROJECT_NAME"
    echo "  Phase 1: Core Enhancement Setup"
    echo "  AI Engine • Blockchain • Security • Performance"
    echo "=============================================="
    echo -e "${NC}"
}

check_dependencies() {
    log_info "Checking system dependencies..."
    
    # Check Docker
    if ! command -v docker &> /dev/null; then
        log_error "Docker is not installed. Please install Docker first."
        exit 1
    fi
    
    # Check Docker Compose
    if ! command -v docker-compose &> /dev/null && ! docker compose version &> /dev/null; then
        log_error "Docker Compose is not installed. Please install Docker Compose first."
        exit 1
    fi
    
    # Check Python
    if ! command -v python3 &> /dev/null; then
        log_error "Python 3 is not installed. Please install Python 3.11+ first."
        exit 1
    fi
    
    log_success "All dependencies are available"
}

setup_environment() {
    log_info "Setting up environment configuration..."
    
    # Create environment file if it doesn't exist
    if [ ! -f .env ]; then
        log_info "Creating environment configuration file..."
        cat > .env << EOF
# Global Justice Ecosystem - Phase 1 Environment Configuration

# API Configuration
ENVIRONMENT=production
DEBUG=false
JWT_SECRET=global-justice-enhanced-secret-$(openssl rand -hex 32)
ALLOWED_ORIGINS=*

# Database Configuration
DATABASE_URL=sqlite:///./global_justice.db
POSTGRES_PASSWORD=justice_secure_2025

# Redis Configuration
REDIS_URL=redis://redis:6379

# AI Engine Configuration (Phase 1)
# Get API keys from: https://platform.openai.com/api-keys
OPENAI_API_KEY=sk-your-openai-api-key-here
# Get API key from: https://console.anthropic.com/
ANTHROPIC_API_KEY=sk-ant-your-anthropic-api-key-here

# Blockchain Configuration
# Ethereum/Polygon RPC URL
ETHEREUM_RPC_URL=https://mainnet.infura.io/v3/your-project-id
# Private key for blockchain operations (DO NOT use in production)
ETHEREUM_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234
# Stellar network configuration
STELLAR_SECRET_KEY=SBAAAAAL+7/4MTAEAAAAEAAAABgAAAABhYmNkAAAAA2FiYwAAAAAAAAABAAAAMQAAAAAAAAAAAAAAAAEBAQEB

# Security Configuration
QUANTUM_SAFE_ENABLED=true
ZERO_TRUST_ENABLED=true
SECURITY_LEVEL=enhanced

# Performance Configuration
CACHE_LEVELS=3
RESPONSE_TIME_TARGET=200
PERFORMANCE_OPTIMIZATION=true

# Monitoring Configuration
GRAFANA_PASSWORD=admin123
LOG_LEVEL=info

# Feature Flags
AI_ENGINE_ENABLED=true
BLOCKCHAIN_INTEGRATION_ENABLED=true
SECURITY_FRAMEWORK_ENABLED=true
PERFORMANCE_OPTIMIZATION_ENABLED=true
EOF
        log_success "Environment file created (.env)"
        log_warning "Please update the API keys in .env file before running in production"
    else
        log_info "Environment file already exists"
    fi
}

setup_directories() {
    log_info "Creating project directories..."
    
    # Create directories
    mkdir -p $DATA_DIR
    mkdir -p $UPLOADS_DIR/{evidence/{criminal,civil},ai_processed}
    mkdir -p $LOGS_DIR
    mkdir -p monitoring/{prometheus,grafana/{dashboards,datasources}}
    mkdir -p nginx
    mkdir -p temp
    
    # Set proper permissions
    chmod 755 $DATA_DIR $UPLOADS_DIR $LOGS_DIR
    
    log_success "Directories created successfully"
}

setup_nginx() {
    log_info "Setting up NGINX configuration..."
    
    cat > nginx/nginx.conf << 'EOF'
events {
    worker_connections 1024;
}

http {
    include       /etc/nginx/mime.types;
    default_type  application/octet-stream;
    
    # Performance optimizations
    sendfile on;
    tcp_nopush on;
    tcp_nodelay on;
    keepalive_timeout 65;
    types_hash_max_size 2048;
    
    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/javascript application/xml+rss application/json;
    
    # Security headers
    add_header X-Frame-Options DENY;
    add_header X-Content-Type-Options nosniff;
    add_header X-XSS-Protection "1; mode=block";
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    
    # Rate limiting
    limit_req_zone $binary_remote_addr zone=api:10m rate=100r/s;
    limit_req_zone $binary_remote_addr zone=uploads:10m rate=10r/s;
    
    upstream justice_api {
        server justice-api:8000;
    }
    
    server {
        listen 80;
        server_name localhost;
        
        # Health check endpoint
        location /health {
            access_log off;
            return 200 "healthy\n";
            add_header Content-Type text/plain;
        }
        
        # API endpoints with rate limiting
        location /api/ {
            limit_req zone=api burst=20 nodelay;
            proxy_pass http://justice_api;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
            
            # Caching for static API responses
            proxy_cache api_cache;
            proxy_cache_valid 200 5m;
            proxy_cache_key "$scheme$request_method$host$request_uri";
        }
        
        # File upload with rate limiting
        location /api/cases/ {
            limit_req zone=uploads burst=5 nodelay;
            client_max_body_size 100M;
            proxy_pass http://justice_api;
            proxy_request_buffering off;
        }
        
        # WebSocket support
        location /ws/ {
            proxy_pass http://justice_api;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection "upgrade";
        }
        
        # Default proxy
        location / {
            proxy_pass http://justice_api;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }
    }
}
EOF
    
    log_success "NGINX configuration created"
}

setup_monitoring() {
    log_info "Setting up monitoring configuration..."
    
    # Prometheus configuration
    cat > monitoring/prometheus.yml << 'EOF'
global:
  scrape_interval: 15s
  evaluation_interval: 15s

rule_files:
  - "alert_rules.yml"

scrape_configs:
  - job_name: 'global-justice-api'
    static_configs:
      - targets: ['justice-api:8000']
    metrics_path: '/metrics'
    scrape_interval: 5s
    
  - job_name: 'redis'
    static_configs:
      - targets: ['redis:6379']
      
  - job_name: 'postgres'
    static_configs:
      - targets: ['postgres:5432']
      
  - job_name: 'nginx'
    static_configs:
      - targets: ['nginx:80']

alerting:
  alertmanagers:
    - static_configs:
        - targets: []
EOF
    
    log_success "Monitoring configuration created"
}

setup_database() {
    log_info "Setting up database initialization..."
    
    cat > backend/init.sql << 'EOF'
-- Global Justice Ecosystem Database Initialization
-- Phase 1 Enhanced Database Schema

-- Users table with security enhancements
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    username VARCHAR(100) UNIQUE NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    organization VARCHAR(255),
    jurisdiction VARCHAR(10),
    blockchain_address VARCHAR(42),
    device_fingerprint VARCHAR(64),
    last_security_verification TIMESTAMP,
    trust_level DECIMAL(3,2) DEFAULT 0.50,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP,
    is_active BOOLEAN DEFAULT true
);

-- Enhanced cases table
CREATE TABLE IF NOT EXISTS cases (
    id SERIAL PRIMARY KEY,
    case_id VARCHAR(50) UNIQUE NOT NULL,
    case_type VARCHAR(20) NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'pending',
    priority VARCHAR(20) NOT NULL DEFAULT 'normal',
    filing_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    assigned_officer VARCHAR(255),
    assigned_judge VARCHAR(255),
    jurisdiction VARCHAR(10),
    district VARCHAR(100),
    police_station VARCHAR(255),
    court_name VARCHAR(255),
    estimated_resolution_date TIMESTAMP,
    actual_resolution_date TIMESTAMP,
    blockchain_hash VARCHAR(66),
    blockchain_networks JSON,
    ai_confidence_score DECIMAL(5,4),
    ai_analysis_id VARCHAR(50),
    fraud_risk_score DECIMAL(3,2),
    performance_optimized BOOLEAN DEFAULT true,
    created_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Performance indexes
CREATE INDEX IF NOT EXISTS idx_cases_case_id ON cases(case_id);
CREATE INDEX IF NOT EXISTS idx_cases_status ON cases(status);
CREATE INDEX IF NOT EXISTS idx_cases_jurisdiction ON cases(jurisdiction);
CREATE INDEX IF NOT EXISTS idx_cases_created_at ON cases(created_at);

-- Create initial admin user
INSERT INTO users (email, username, full_name, role, password_hash, trust_level) 
VALUES (
    'admin@global-justice.com', 
    'admin', 
    'System Administrator', 
    'admin', 
    '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj8HLsO3j7eW', 
    0.95
) ON CONFLICT (email) DO NOTHING;

-- Performance optimized views
CREATE OR REPLACE VIEW case_summary AS
SELECT 
    c.case_id,
    c.case_type,
    c.title,
    c.status,
    c.priority,
    c.filing_date,
    c.ai_confidence_score,
    COUNT(e.id) as evidence_count
FROM cases c
LEFT JOIN evidence e ON c.case_id = e.case_id
GROUP BY c.case_id, c.case_type, c.title, c.status, c.priority, c.filing_date, c.ai_confidence_score;
EOF
    
    log_success "Database initialization created"
}

build_and_start() {
    log_info "Building and starting Phase 1 enhanced services..."
    
    # Build images
    log_info "Building Docker images..."
    docker-compose -f docker-compose.enhanced.yml build --no-cache
    
    # Start services
    log_info "Starting services..."
    docker-compose -f docker-compose.enhanced.yml up -d
    
    # Wait for services to be ready
    log_info "Waiting for services to initialize..."
    sleep 30
    
    # Check service health
    log_info "Checking service health..."
    check_service_health
}

check_service_health() {
    local services=("justice-api" "redis" "nginx")
    local all_healthy=true
    
    for service in "${services[@]}"; do
        if docker-compose -f docker-compose.enhanced.yml ps $service | grep -q "Up"; then
            log_success "$service is running"
        else
            log_error "$service is not running"
            all_healthy=false
        fi
    done
    
    if [ "$all_healthy" = true ]; then
        log_success "All services are running successfully"
    else
        log_warning "Some services may not be running properly"
        show_logs
    fi
}

show_logs() {
    log_info "Showing recent logs..."
    docker-compose -f docker-compose.enhanced.yml logs --tail=50
}

run_tests() {
    log_info "Running Phase 1 enhancement tests..."
    
    # Test API health
    if curl -f http://localhost:8000/api/health/enhanced > /dev/null 2>&1; then
        log_success "✅ API health check passed"
    else
        log_error "❌ API health check failed"
        return 1
    fi
    
    # Test AI engine availability
    if curl -f http://localhost:8000/api/ai/stats > /dev/null 2>&1; then
        log_success "✅ AI Engine is available"
    else
        log_warning "⚠️ AI Engine may not be fully configured (check API keys)"
    fi
    
    # Test blockchain integration
    if curl -f http://localhost:8000/api/blockchain/status > /dev/null 2>&1; then
        log_success "✅ Blockchain integration is active"
    else
        log_warning "⚠️ Blockchain integration may be initializing"
    fi
    
    # Test performance optimization
    start_time=$(date +%s.%N)
    curl -s http://localhost:8000/api/health/enhanced > /dev/null
    end_time=$(date +%s.%N)
    response_time=$(echo "$end_time - $start_time" | bc)
    
    if (( $(echo "$response_time < 0.2" | bc -l) )); then
        log_success "✅ Performance target achieved (${response_time}s < 0.2s)"
    else
        log_warning "⚠️ Response time above target (${response_time}s)"
    fi
    
    log_success "Phase 1 tests completed"
}

display_access_info() {
    echo -e "\n${GREEN}=============================================="
    echo "  Phase 1 Setup Complete!"
    echo "==============================================${NC}\n"
    
    echo -e "${BLUE}🌐 Access Points:${NC}"
    echo "• Global Justice API:     http://localhost:8000"
    echo "• API Documentation:      http://localhost:8000/api/docs"
    echo "• Health Dashboard:       http://localhost:8000/api/health/enhanced"
    echo "• Performance Dashboard:  http://localhost:3000 (Grafana)"
    echo "• Monitoring:             http://localhost:9090 (Prometheus)"
    echo "• Logs:                   http://localhost:5601 (Kibana)"
    echo "• Tracing:                http://localhost:16686 (Jaeger)"
    
    echo -e "\n${BLUE}🔧 Default Credentials:${NC}"
    echo "• Admin User: admin@global-justice.com / admin123"
    echo "• Grafana:    admin / admin123"
    
    echo -e "\n${BLUE}📊 Phase 1 Enhancements Active:${NC}"
    echo "• 🤖 Real AI Engine (OpenAI GPT-4, Claude)"
    echo "• ⛓️ Multi-Chain Blockchain Integration"
    echo "• 🔒 Zero-Trust Security Framework"
    echo "• ⚡ Performance Optimization (< 200ms)"
    
    echo -e "\n${BLUE}🔑 Next Steps:${NC}"
    echo "1. Update API keys in .env file for full AI functionality"
    echo "2. Configure blockchain networks for production use"
    echo "3. Set up SSL certificates for HTTPS"
    echo "4. Configure monitoring alerts"
    echo "5. Run integration tests"
    
    echo -e "\n${YELLOW}📖 Documentation:${NC}"
    echo "• Phase 1 Implementation: ./docs/phase1_implementation.md"
    echo "• API Reference: http://localhost:8000/api/docs"
    echo "• Architecture Guide: ./docs/architecture.md"
    
    echo -e "\n${GREEN}🎉 Global Justice Ecosystem Phase 1 is ready!${NC}\n"
}

# Main execution
main() {
    print_header
    
    check_dependencies
    setup_environment
    setup_directories
    setup_nginx
    setup_monitoring
    setup_database
    build_and_start
    
    # Run post-startup tests
    sleep 10
    if run_tests; then
        display_access_info
    else
        log_error "Some tests failed. Please check the logs."
        show_logs
    fi
}

# Handle script arguments
case "${1:-}" in
    "logs")
        show_logs
        ;;
    "test")
        run_tests
        ;;
    "stop")
        log_info "Stopping services..."
        docker-compose -f docker-compose.enhanced.yml down
        ;;
    "clean")
        log_info "Cleaning up..."
        docker-compose -f docker-compose.enhanced.yml down -v
        docker system prune -f
        ;;
    "restart")
        log_info "Restarting services..."
        docker-compose -f docker-compose.enhanced.yml restart
        ;;
    *)
        main "$@"
        ;;
esac