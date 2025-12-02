#!/usr/bin/env python3
"""
AI Judge Platform - Configuration Checker
Verifies that AI integration is properly configured
"""

import os
import sys
from pathlib import Path

# ANSI color codes
GREEN = '\033[92m'
YELLOW = '\033[93m'
RED = '\033[91m'
BLUE = '\033[94m'
BOLD = '\033[1m'
RESET = '\033[0m'

def print_header(text):
    print(f"\n{BOLD}{BLUE}{'='*60}{RESET}")
    print(f"{BOLD}{BLUE}{text.center(60)}{RESET}")
    print(f"{BOLD}{BLUE}{'='*60}{RESET}\n")

def print_success(text):
    print(f"{GREEN}✓{RESET} {text}")

def print_warning(text):
    print(f"{YELLOW}⚠{RESET} {text}")

def print_error(text):
    print(f"{RED}✗{RESET} {text}")

def print_info(text):
    print(f"{BLUE}ℹ{RESET} {text}")

def check_environment_file():
    """Check if .env file exists"""
    env_path = Path(".env")
    env_example_path = Path(".env.example")
    
    if env_path.exists():
        print_success(".env file exists")
        return True
    elif env_example_path.exists():
        print_warning(".env file not found, but .env.example exists")
        print_info("Run: cp .env.example .env")
        return False
    else:
        print_error("Neither .env nor .env.example found")
        return False

def check_dependencies():
    """Check if required packages are installed"""
    required = {
        'openai': 'OpenAI GPT-4 integration',
        'anthropic': 'Anthropic Claude integration',
        'dotenv': 'Environment variable management',
        'fastapi': 'Web framework',
        'uvicorn': 'ASGI server'
    }
    
    all_installed = True
    
    for package, description in required.items():
        try:
            if package == 'dotenv':
                __import__('dotenv')
            else:
                __import__(package)
            print_success(f"{package:15s} - {description}")
        except ImportError:
            print_error(f"{package:15s} - NOT INSTALLED ({description})")
            all_installed = False
    
    return all_installed

def check_api_keys():
    """Check if API keys are configured"""
    try:
        from dotenv import load_dotenv
        load_dotenv()
    except ImportError:
        print_warning("python-dotenv not installed, cannot check API keys")
        return False
    
    checks = {
        'OPENAI_API_KEY': 'OpenAI API Key',
        'ANTHROPIC_API_KEY': 'Anthropic API Key (Optional)',
        'ENABLE_REAL_AI': 'Real AI Enabled'
    }
    
    has_openai = False
    has_anthropic = False
    ai_enabled = False
    
    for env_var, description in checks.items():
        value = os.getenv(env_var)
        
        if env_var == 'ENABLE_REAL_AI':
            if value and value.lower() == 'true':
                print_success(f"{env_var:25s} - Enabled")
                ai_enabled = True
            else:
                print_warning(f"{env_var:25s} - Disabled (set to 'true' to enable)")
        
        elif value and len(value) > 10:
            # Mask the key for security
            masked = value[:8] + '...' + value[-4:]
            print_success(f"{env_var:25s} - Configured ({masked})")
            if env_var == 'OPENAI_API_KEY':
                has_openai = True
            elif env_var == 'ANTHROPIC_API_KEY':
                has_anthropic = True
        else:
            if 'Optional' not in description:
                print_warning(f"{env_var:25s} - NOT CONFIGURED ({description})")
            else:
                print_info(f"{env_var:25s} - Not configured (optional)")
    
    return has_openai and ai_enabled

def check_ai_services():
    """Check if ai_services.py is present"""
    ai_services_path = Path("ai_services.py")
    
    if ai_services_path.exists():
        print_success("ai_services.py found")
        
        # Try to import it
        try:
            sys.path.insert(0, str(Path.cwd()))
            from ai_services import ai_judge_service
            print_success("ai_services module loaded successfully")
            
            # Check availability
            if ai_judge_service.openai_available:
                print_success("OpenAI client initialized")
            else:
                print_warning("OpenAI client not available (check API key)")
            
            if ai_judge_service.anthropic_available:
                print_success("Anthropic client initialized")
            else:
                print_info("Anthropic client not available (optional)")
            
            return True
        except Exception as e:
            print_error(f"Failed to import ai_services: {str(e)}")
            return False
    else:
        print_error("ai_services.py not found")
        return False

def check_database():
    """Check if database is initialized"""
    db_path = Path("ai_judge.db")
    
    if db_path.exists():
        print_success("Database file exists (ai_judge.db)")
        return True
    else:
        print_info("Database not initialized yet (will be created on first run)")
        return True

def print_recommendations(results):
    """Print recommendations based on checks"""
    print_header("RECOMMENDATIONS")
    
    if not results['env_file']:
        print("1. Create .env file:")
        print("   cp .env.example .env")
        print("")
    
    if not results['dependencies']:
        print("2. Install required dependencies:")
        print("   pip install -r requirements.txt")
        print("   OR minimum:")
        print("   pip install openai anthropic python-dotenv")
        print("")
    
    if not results['api_keys']:
        print("3. Configure API keys in .env file:")
        print("   - Get OpenAI key: https://platform.openai.com/api-keys")
        print("   - Get Anthropic key: https://console.anthropic.com (optional)")
        print("   - Set ENABLE_REAL_AI=true")
        print("")
    
    if results['dependencies'] and results['api_keys'] and results['ai_services']:
        print_success("✓ All checks passed! Real AI integration is ready to use.")
        print("")
        print("To start the server:")
        print("   python3 -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload")
        print("")
    else:
        print_warning("⚠ Some checks failed. Follow recommendations above.")
        print("")
        print("For detailed instructions, see:")
        print("   AI_INTEGRATION_GUIDE.md")

def main():
    print_header("AI JUDGE PLATFORM - CONFIGURATION CHECKER")
    
    print_info("Checking AI integration setup...")
    print("")
    
    results = {
        'env_file': False,
        'dependencies': False,
        'api_keys': False,
        'ai_services': False,
        'database': False
    }
    
    # Check .env file
    print(f"\n{BOLD}1. Environment Configuration:{RESET}")
    results['env_file'] = check_environment_file()
    
    # Check dependencies
    print(f"\n{BOLD}2. Python Dependencies:{RESET}")
    results['dependencies'] = check_dependencies()
    
    # Check API keys
    print(f"\n{BOLD}3. API Keys & Configuration:{RESET}")
    results['api_keys'] = check_api_keys()
    
    # Check AI services
    print(f"\n{BOLD}4. AI Services Module:{RESET}")
    results['ai_services'] = check_ai_services()
    
    # Check database
    print(f"\n{BOLD}5. Database:{RESET}")
    results['database'] = check_database()
    
    # Print recommendations
    print_recommendations(results)
    
    # Exit code
    if all(results.values()):
        sys.exit(0)
    else:
        sys.exit(1)

if __name__ == "__main__":
    main()
