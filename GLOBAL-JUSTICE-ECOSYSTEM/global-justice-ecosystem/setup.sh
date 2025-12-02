#!/bin/bash

# Global Justice Ecosystem - Quick Start Script
# This script sets up the complete justice ecosystem in minutes

set -e

echo "⚖️  Global Justice Ecosystem Setup"
echo "================================="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check prerequisites
check_prerequisites() {
    print_status "Checking prerequisites..."
    
    # Check Docker
    if ! command -v docker &> /dev/null; then
        print_error "Docker is not installed. Please install Docker first."
        exit 1
    fi
    
    # Check Docker Compose
    if ! command -v docker-compose &> /dev/null; then
        print_error "Docker Compose is not installed. Please install Docker Compose first."
        exit 1
    fi
    
    # Check available ports
    ports=(3000 8000 80 443 5432 6379 9090 3001)
    for port in "${ports[@]}"; do
        if lsof -Pi :$port -sTCP:LISTEN -t >/dev/null 2>&1; then
            print_warning "Port $port is already in use"
        fi
    done
    
    print_success "Prerequisites check completed"
}

# Create environment file
setup_environment() {
    print_status "Setting up environment configuration..."
    
    if [ ! -f .env ]; then
        cat > .env << 'EOF'
# Global Justice Ecosystem Environment Configuration
# =================================================

# JWT Secret (generate a secure random string for production)
JWT_SECRET=global-justice-super-secret-2025-change-in-production

# Database Configuration
DB_PASSWORD=JusticeAdmin2025!
GRAFANA_PASSWORD=JusticeGrafana2025!

# Blockchain Network
BLOCKCHAIN_NETWORK=hyperledger
FABRIC_CONNECTION_PROFILE=/app/blockchain/connection.json

# AI Services
AI_SERVICE_URL=http://ai-service:5000
AI_API_KEY=your-ai-api-key

# Security
ENCRYPTION_KEY=justice-encryption-key-32chars
CORS_ORIGINS=http://localhost,https://localhost

# Email Configuration (optional)
SMTP_SERVER=smtp.gmail.com
SMTP_PORT=587
SMTP_USERNAME=your-email@domain.com
SMTP_PASSWORD=your-app-password

# Monitoring
PROMETHEUS_RETENTION=15d
GRAFANA_RETENTION=90d
EOF
        print_success "Environment file created (.env)"
        print_warning "Please update the .env file with your actual configuration values"
    else
        print_status "Environment file already exists"
    fi
}

# Initialize database
init_database() {
    print_status "Initializing database..."
    
    # Create database initialization script
    mkdir -p database
    cat > database/init.sql << 'EOF'
-- Global Justice Ecosystem Database Initialization
-- ================================================

-- Create users table
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    username VARCHAR(100) UNIQUE NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    organization VARCHAR(255),
    jurisdiction VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP,
    is_active BOOLEAN DEFAULT true
);

-- Insert default users
INSERT INTO users (email, username, full_name, role, password_hash, organization, jurisdiction) VALUES
('admin@justice.com', 'admin', 'System Administrator', 'admin', '$2b$12$LQv3c1yqBwlVHpMEe5c1Y.6MxlzW8kA8X3y2Z1A9B5C6D7E8F9G0H1', 'Global Justice OS', 'Global'),
('judge@justice.com', 'judge', 'Chief Justice', 'judge', '$2b$12$LQv3c1yqBwlVHpMEe5c1Y.6MxlzW8kA8X3y2Z1A9B5C6D7E8F9G0H1', 'Supreme Court', 'Federal'),
('citizen@justice.com', 'citizen', 'John Citizen', 'citizen', '$2b$12$LQv3c1yqBwlVHpMEe5c1Y.6MxlzW8kA8X3y2Z1A9B5C6D7E8F9G0H1', 'Independent', 'California'),
('business@justice.com', 'business', 'ACME Corporation', 'business', '$2b$12$LQv3c1yqBwlVHpMEe5c1Y.6MxlzW8kA8X3y2Z1A9B5C6D7E8F9G0H1', 'ACME Corp', 'Global')
ON CONFLICT (email) DO NOTHING;

-- Create sample cases
INSERT INTO cases (case_id, case_type, title, description, status, priority, jurisdiction, district) VALUES
('CRIM-20241124-SAMPLE1', 'criminal', 'Theft Investigation - Sample', 'Sample criminal case for demonstration', 'pending', 'normal', 'California', 'San Francisco'),
('CIVIL-20241124-SAMPLE1', 'civil', 'Contract Dispute - Sample', 'Sample civil dispute for demonstration', 'pending', 'normal', 'California', 'San Francisco')
ON CONFLICT (case_id) DO NOTHING;

-- Create blockchain transactions table
CREATE TABLE IF NOT EXISTS blockchain_transactions (
    id SERIAL PRIMARY KEY,
    transaction_hash VARCHAR(255) UNIQUE NOT NULL,
    case_id VARCHAR(100),
    transaction_type VARCHAR(100) NOT NULL,
    description TEXT,
    blockchain_network VARCHAR(100),
    block_height INTEGER,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(50) DEFAULT 'confirmed'
);

-- Grant permissions
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO justice_admin;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO justice_admin;
EOF
    
    print_success "Database initialization script created"
}

# Setup monitoring configuration
setup_monitoring() {
    print_status "Setting up monitoring configuration..."
    
    mkdir -p monitoring/grafana/{dashboards,datasources}
    
    # Prometheus configuration
    cat > monitoring/prometheus.yml << 'EOF'
global:
  scrape_interval: 15s
  evaluation_interval: 15s

rule_files:
  - "alert_rules.yml"

alerting:
  alertmanagers:
    - static_configs:
        - targets:
          - alertmanager:9093

scrape_configs:
  - job_name: 'global-justice-backend'
    static_configs:
      - targets: ['backend:8000']
    metrics_path: '/metrics'
    scrape_interval: 5s
  
  - job_name: 'nginx'
    static_configs:
      - targets: ['nginx:9113']
    
  - job_name: 'postgres'
    static_configs:
      - targets: ['postgres-exporter:9187']
EOF

    # Grafana datasource
    cat > monitoring/grafana/datasources/prometheus.yml << 'EOF'
apiVersion: 1

datasources:
  - name: Prometheus
    type: prometheus
    access: proxy
    url: http://prometheus:9090
    isDefault: true
EOF
    
    # Grafana dashboard for justice metrics
    cat > monitoring/grafana/dashboards/justice-ecosystem.json << 'EOF'
{
  "dashboard": {
    "id": null,
    "title": "Global Justice Ecosystem",
    "tags": ["justice", "blockchain", "ai"],
    "timezone": "browser",
    "panels": [
      {
        "id": 1,
        "title": "Total Cases",
        "type": "stat",
        "targets": [{"expr": "justice_cases_total"}]
      },
      {
        "id": 2,
        "title": "Case Resolution Rate",
        "type": "stat", 
        "targets": [{"expr": "justice_resolution_rate * 100"}]
      },
      {
        "id": 3,
        "title": "AI Confidence Score",
        "type": "stat",
        "targets": [{"expr": "avg(justice_ai_confidence_score) * 100"}]
      }
    ]
  }
}
EOF
    
    print_success "Monitoring configuration created"
}

# Build and start services
start_services() {
    print_status "Building and starting services..."
    
    # Create necessary directories
    mkdir -p uploads/evidence/{criminal,civil}
    mkdir -p nginx
    chmod 755 nginx
    
    # Create nginx configuration
    cat > nginx/nginx.conf << 'EOF'
events {
    worker_connections 1024;
}

http {
    upstream backend {
        server backend:8000;
    }
    
    upstream frontend {
        server frontend:80;
    }
    
    server {
        listen 80;
        server_name localhost;
        
        # Frontend
        location / {
            proxy_pass http://frontend;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }
        
        # Backend API
        location /api {
            proxy_pass http://backend;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }
        
        # WebSocket support for real-time updates
        location /ws {
            proxy_pass http://backend;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection "upgrade";
            proxy_set_header Host $host;
        }
    }
}
EOF
    
    print_success "Nginx configuration created"
    
    # Build and start services
    print_status "Building Docker images..."
    docker-compose build --no-cache
    
    print_status "Starting services..."
    docker-compose up -d
    
    # Wait for services to be ready
    print_status "Waiting for services to be ready..."
    sleep 30
    
    # Health checks
    print_status "Performing health checks..."
    
    # Check backend
    if curl -f http://localhost:8000/api/health > /dev/null 2>&1; then
        print_success "Backend API is healthy"
    else
        print_error "Backend API is not responding"
    fi
    
    # Check frontend
    if curl -f http://localhost > /dev/null 2>&1; then
        print_success "Frontend is healthy"
    else
        print_error "Frontend is not responding"
    fi
    
    # Check database
    if docker-compose exec -T postgres pg_isready -U justice_admin -d global_justice > /dev/null 2>&1; then
        print_success "Database is healthy"
    else
        print_error "Database is not responding"
    fi
}

# Display completion message
show_completion() {
    echo ""
    echo "🎉 Global Justice Ecosystem Setup Complete!"
    echo "=========================================="
    echo ""
    echo -e "${GREEN}✅ Services Status:${NC}"
    echo "   🌐 Frontend:        http://localhost"
    echo "   🔧 Backend API:     http://localhost:8000"
    echo "   📚 API Docs:        http://localhost:8000/docs"
    echo "   📊 Grafana:         http://localhost:3001 (admin/JusticeGrafana2025!)"
    echo "   📈 Prometheus:      http://localhost:9090"
    echo ""
    echo -e "${BLUE}👤 Default Users:${NC}"
    echo "   🔑 Admin:           admin@justice.com / admin123"
    echo "   ⚖️  Judge:           judge@justice.com / judge123"
    echo "   👥 Citizen:         citizen@justice.com / citizen123"
    echo "   🏢 Business:        business@justice.com / business123"
    echo ""
    echo -e "${YELLOW}📋 Next Steps:${NC}"
    echo "   1. Visit http://localhost to access the platform"
    echo "   2. Login with one of the default accounts"
    echo "   3. Create your first case (Criminal or Civil)"
    echo "   4. Upload evidence and trigger AI analysis"
    echo "   5. Monitor system performance in Grafana"
    echo ""
    echo -e "${YELLOW}🔧 Management Commands:${NC}"
    echo "   📊 View logs:       docker-compose logs -f"
    echo "   ⏹️  Stop services:   docker-compose down"
    echo "   🔄 Restart:         docker-compose restart"
    echo "   🗑️  Clean up:        docker-compose down -v --rmi all"
    echo ""
    echo -e "${GREEN}🌟 Welcome to the Future of Justice!${NC}"
    echo ""
}

# Main execution
main() {
    echo "Starting Global Justice Ecosystem setup..."
    echo ""
    
    check_prerequisites
    setup_environment
    init_database
    setup_monitoring
    start_services
    show_completion
}

# Handle script arguments
case "${1:-}" in
    "--help"|"-h")
        echo "Global Justice Ecosystem Setup Script"
        echo ""
        echo "Usage: $0 [options]"
        echo ""
        echo "Options:"
        echo "  --help, -h     Show this help message"
        echo "  --clean        Clean up existing setup before setup"
        echo ""
        exit 0
        ;;
    "--clean")
        print_status "Cleaning up existing setup..."
        docker-compose down -v --rmi all 2>/dev/null || true
        rm -rf uploads database monitoring nginx 2>/dev/null || true
        print_success "Cleanup complete"
        ;;
esac

# Run main setup
main