#!/bin/bash

# Global Justice Ecosystem - Phase 1A Custom AI Engine Setup Script
# Foundation Phase: Legal Dataset Collection, Model Selection & Fine-tuning

set -e  # Exit on any error

echo "🚀 Global Justice Ecosystem - Phase 1A Setup"
echo "============================================"
echo "Setting up Custom AI Engine for Legal Applications..."
echo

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

# Check if running in virtual environment
if [[ "$VIRTUAL_ENV" == "" ]]; then
    print_warning "Not running in a virtual environment. Creating one..."
    
    # Check if virtualenv is available
    if ! command -v virtualenv &> /dev/null; then
        print_status "Installing virtualenv..."
        pip install virtualenv
    fi
    
    print_status "Creating virtual environment..."
    python -m venv venv_legal_ai
    source venv_legal_ai/bin/activate
    print_success "Virtual environment created and activated"
fi

print_status "Current Python version: $(python --version)"
print_status "Virtual environment: $VIRTUAL_ENV"
echo

# Check system requirements
print_status "Checking system requirements..."

# Check Python version
python_version=$(python -c "import sys; print('.'.join(map(str, sys.version_info[:2])))")
if [[ "$python_version" < "3.8" ]]; then
    print_error "Python 3.8+ required. Current version: $python_version"
    exit 1
fi
print_success "Python version: $python_version ✓"

# Check available memory
if command -v free &> /dev/null; then
    total_memory=$(free -g | awk '/^Mem:/{print $2}')
    print_status "Total memory: ${total_memory}GB"
    
    if [[ $total_memory -lt 8 ]]; then
        print_warning "Less than 8GB RAM available. Custom AI training may be limited."
    else
        print_success "Sufficient memory for AI training ✓"
    fi
else
    print_warning "Could not check system memory"
fi

# Check GPU availability
print_status "Checking GPU availability..."
if command -v nvidia-smi &> /dev/null; then
    gpu_count=$(nvidia-smi --list-gpus | wc -l)
    gpu_memory=$(nvidia-smi --query-gpu=memory.total --format=csv,noheader,nounits | head -1)
    print_success "GPU found: $gpu_count GPU(s) with ${gpu_memory}MB memory"
    
    if [[ $gpu_memory -lt 16000 ]]; then
        print_warning "Less than 16GB GPU memory. Large model training may be limited."
    else
        print_success "Sufficient GPU memory for training ✓"
    fi
else
    print_warning "No NVIDIA GPU detected. CPU training will be slower."
fi

echo

# Update pip
print_status "Updating pip..."
pip install --upgrade pip setuptools wheel

# Install base requirements
print_status "Installing core dependencies..."
pip install -r requirements_enhanced.txt

echo

# Download NLTK data
print_status "Downloading NLTK data for legal text processing..."
python -c "
import nltk
import sys

print('Downloading NLTK corpora...')
nltk.download('punkt', quiet=True)
nltk.download('stopwords', quiet=True)
nltk.download('wordnet', quiet=True)
nltk.download('averaged_perceptron_tagger', quiet=True)
nltk.download('punkt_tab', quiet=True)

print('NLTK data downloaded successfully!')
"

print_success "NLTK data setup complete"
echo

# Create directory structure
print_status "Creating directory structure for custom AI engine..."

DIRECTORIES=(
    "legal_data"
    "legal_data/raw"
    "legal_data/processed"
    "legal_data/embeddings"
    "legal_data/models"
    "legal_data/experiments"
    "mlflow_artifacts"
    "wandb_logs"
    "tensorboard_logs"
    "config_backups"
)

for dir in "${DIRECTORIES[@]}"; do
    mkdir -p "$dir"
    print_status "Created: $dir"
done

print_success "Directory structure created"
echo

# Create configuration files
print_status "Creating configuration files..."

# Main config file
cat > config/legal_ai_config.json << EOF
{
    "phase": "1A",
    "phase_name": "Foundation",
    "environment": "development",
    "setup_date": "$(date -Iseconds)",
    "ai_engine": {
        "max_model_memory_gb": 16,
        "batch_size": 4,
        "max_sequence_length": 512,
        "learning_rate": 5e-5,
        "num_epochs": 3,
        "gradient_accumulation_steps": 4,
        "warmup_steps": 100,
        "save_steps": 500,
        "eval_steps": 250,
        "logging_steps": 50
    },
    "data_collection": {
        "sources": [
            "court_records",
            "statutes", 
            "regulations",
            "case_law",
            "legal_precedents",
            "international_law",
            "academic_papers",
            "legal_encyclopedias"
        ],
        "min_documents_per_source": 100,
        "max_documents_per_source": 1000
    },
    "model_selection": {
        "preferred_models": [
            "legal_bert_large",
            "llama3.1_8b", 
            "mistral_base"
        ],
        "selection_criteria": [
            "legal_accuracy",
            "performance",
            "memory_efficiency"
        ]
    },
    "security": {
        "encryption_enabled": true,
        "audit_logging": true,
        "access_control": "rbac"
    },
    "monitoring": {
        "mlflow_tracking": true,
        "wandb_tracking": true,
        "tensorboard_logging": true,
        "prometheus_metrics": true
    }
}
EOF

print_success "Configuration file created: config/legal_ai_config.json"

# MLflow configuration
cat > config/mlflow_config.json << EOF
{
    "tracking_uri": "sqlite:///mlflow.db",
    "experiment_name": "LegalAI_Custom_Phase1A",
    "artifact_location": "./mlflow_artifacts",
    "backend_store_uri": "sqlite:///mlflow_backend.db"
}
EOF

print_success "MLflow configuration created"

echo

# Initialize database
print_status "Initializing databases..."

# Initialize MLflow
if command -v mlflow &> /dev/null; then
    mlflow --version
    print_success "MLflow is available"
else
    print_warning "MLflow not found, will use SQLite tracking"
fi

# Initialize local database if PostgreSQL is not available
print_status "Setting up local SQLite database for development..."

sqlite3 legal_data/development.db << EOF
CREATE TABLE IF NOT EXISTS legal_documents (
    id TEXT PRIMARY KEY,
    title TEXT,
    content TEXT,
    document_type TEXT,
    jurisdiction TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS model_experiments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    model_name TEXT,
    training_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    accuracy REAL,
    loss REAL,
    config_json TEXT,
    artifacts_path TEXT
);

CREATE TABLE IF NOT EXISTS legal_analysis (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    document_id TEXT,
    analysis_result TEXT,
    confidence REAL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
EOF

print_success "Local SQLite database initialized"
echo

# Test imports
print_status "Testing module imports..."

python << 'EOF'
import sys
import importlib

# List of critical modules to test
critical_modules = [
    'torch',
    'transformers',
    'nltk',
    'textblob',
    'numpy',
    'pandas',
    'sklearn',
    'requests',
    'sqlalchemy',
    'redis'
]

print("Testing critical module imports...")

failed_imports = []
for module in critical_modules:
    try:
        importlib.import_module(module)
        print(f"✓ {module}")
    except ImportError as e:
        print(f"✗ {module}: {e}")
        failed_imports.append(module)

if failed_imports:
    print(f"\nFailed to import: {', '.join(failed_imports)}")
    print("Please install missing dependencies with: pip install -r requirements_enhanced.txt")
    sys.exit(1)
else:
    print("\nAll critical modules imported successfully!")

# Test custom AI engine components
try:
    from config_loader import SecureConfigLoader, load_config
    print("✓ Custom config loader")
except ImportError as e:
    print(f"✗ Config loader: {e}")

try:
    from ai_engine_v2 import CustomLegalAIEngine, LegalDatasetCollector
    print("✓ Custom AI engine")
except ImportError as e:
    print(f"✗ Custom AI engine: {e}")

print("\nImport test completed!")
EOF

print_success "Module import test completed"
echo

# Create environment setup
print_status "Setting up environment..."

# Copy environment templates
cp .env.example.development .env
print_success "Created .env from development template"

# Generate secure configuration
python << 'EOF'
from config_loader import SecureConfigLoader
import os

print("Generating secure encryption key...")
loader = SecureConfigLoader()

# Generate security audit
audit = loader.generate_security_audit()

# Save audit
import json
with open('security_audit.json', 'w') as f:
    json.dump(audit, f, indent=2)

print("Security audit generated and saved to security_audit.json")
print(f"Found {len(audit['security_recommendations'])} security recommendations")
EOF

print_success "Environment configuration generated"
echo

# Create test script
print_status "Creating test script..."

cat > test_custom_ai_engine.py << 'EOF'
#!/usr/bin/env python3
"""
Test script for Custom Legal AI Engine Phase 1A
"""

import asyncio
import sys
import os
from pathlib import Path

# Add current directory to path
sys.path.append(str(Path(__file__).parent))

async def test_config_loader():
    """Test configuration loader functionality."""
    print("Testing configuration loader...")
    
    try:
        from config_loader import SecureConfigLoader, load_config
        
        # Test creating env examples
        loader = SecureConfigLoader()
        
        # Test creating environment template
        env_file = loader.create_env_example('development', 'test_env.example')
        print(f"✓ Environment template created: {env_file}")
        
        # Test configuration validation
        test_config = {
            'postgresql_host': 'localhost',
            'postgresql_user': 'test',
            'postgresql_password': 'test123',
            'redis_host': 'localhost',
            'jwt_secret_key': 'test-secret-key-32-characters-minimum'
        }
        
        validation = loader.validate_configuration('development', test_config)
        print(f"✓ Configuration validation: {validation['is_valid']}")
        
        return True
        
    except Exception as e:
        print(f"✗ Configuration loader test failed: {e}")
        return False

async def test_legal_dataset_collector():
    """Test legal dataset collector."""
    print("\nTesting legal dataset collector...")
    
    try:
        from ai_engine_v2 import LegalDatasetCollector
        
        config = {
            'data_dir': './legal_data/test',
            'max_length': 512
        }
        
        collector = LegalDatasetCollector(config)
        print("✓ Legal dataset collector initialized")
        
        return True
        
    except Exception as e:
        print(f"✗ Legal dataset collector test failed: {e}")
        return False

async def test_legal_text_processor():
    """Test legal text processor."""
    print("\nTesting legal text processor...")
    
    try:
        from ai_engine_v2 import LegalTextProcessor
        
        config = {
            'max_length': 512,
            'vocab_size': 32000
        }
        
        processor = LegalTextProcessor(config)
        print("✓ Legal text processor initialized")
        
        # Test text cleaning
        test_text = "The plaintiff moves for summary judgment on contract breach."
        clean_text = processor.clean_text(test_text)
        features = processor.extract_legal_features(test_text)
        
        print(f"✓ Text processing: {len(clean_text)} chars, {len(features)} features")
        
        return True
        
    except Exception as e:
        print(f"✗ Legal text processor test failed: {e}")
        return False

async def test_model_selector():
    """Test model selector."""
    print("\nTesting model selector...")
    
    try:
        from ai_engine_v2 import LegalAIModelSelector
        
        selector = LegalAIModelSelector()
        print("✓ Model selector initialized")
        
        # Test model recommendation
        requirements = {
            'max_memory': 16,
            'priority': 'legal_accuracy',
            'specialization': 'legal_only'
        }
        
        recommended_model, model_info = selector.recommend_model(requirements)
        print(f"✓ Model recommendation: {recommended_model}")
        
        return True
        
    except Exception as e:
        print(f"✗ Model selector test failed: {e}")
        return False

async def run_all_tests():
    """Run all component tests."""
    print("🧪 Testing Custom Legal AI Engine Components")
    print("=" * 50)
    
    tests = [
        test_config_loader,
        test_legal_dataset_collector,
        test_legal_text_processor,
        test_model_selector
    ]
    
    results = []
    for test in tests:
        try:
            result = await test()
            results.append(result)
        except Exception as e:
            print(f"✗ Test {test.__name__} failed with exception: {e}")
            results.append(False)
    
    passed = sum(results)
    total = len(results)
    
    print("\n" + "=" * 50)
    print(f"Test Results: {passed}/{total} tests passed")
    
    if passed == total:
        print("🎉 All tests passed! Custom AI Engine is ready for use.")
        print("\nNext steps:")
        print("1. Configure your .env file with required API keys")
        print("2. Run: python ai_engine_v2.py")
        return True
    else:
        print(f"❌ {total - passed} tests failed. Please check the errors above.")
        return False

if __name__ == "__main__":
    success = asyncio.run(run_all_tests())
    sys.exit(0 if success else 1)
EOF

chmod +x test_custom_ai_engine.py
print_success "Test script created: test_custom_ai_engine.py"

echo

# Run initial tests
print_status "Running initial component tests..."
python test_custom_ai_engine.py

echo

# Final setup summary
print_success "🎉 Phase 1A Setup Complete!"
echo

echo "📋 Setup Summary:"
echo "=================="
echo "✓ Virtual environment: $VIRTUAL_ENV"
echo "✓ Dependencies installed: All core and AI libraries"
echo "✓ NLTK data: Downloaded and ready"
echo "✓ Directory structure: Created"
echo "✓ Configuration files: Generated"
echo "✓ Database: Initialized (SQLite + MLflow)"
echo "✓ Environment: Configured (.env)"
echo "✓ Security audit: Generated"
echo "✓ Test suite: Created and run"
echo

echo "🚀 Next Steps:"
echo "==============="
echo "1. Edit .env file with your API keys and credentials"
echo "2. Start custom AI engine: python ai_engine_v2.py"
echo "3. Monitor experiments via MLflow UI: mlflow ui"
echo "4. Check logs: tail -f legal_data/experiments/training.log"
echo

echo "📊 Monitoring & Access:"
echo "========================"
echo "• MLflow UI: http://localhost:5000 (after mlflow start)"
echo "• TensorBoard: http://localhost:6006 (after training)"
echo "• Security audit: cat security_audit.json"
echo "• Configuration backup: config_backups/"
echo

echo "⚠️  Important Notes:"
echo "===================="
echo "• Keep your .env file secure and never commit it"
echo "• Monitor disk space (legal datasets can be large)"
echo "• GPU recommended for model training (CUDA)"
echo "• Regular backups of models and data recommended"
echo

echo "For support, check the documentation or create an issue."
echo "Happy legal AI training! 🏛️⚖️"