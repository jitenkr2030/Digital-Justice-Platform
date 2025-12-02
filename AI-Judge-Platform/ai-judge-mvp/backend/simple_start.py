#!/usr/bin/env python3
import sys

print("Starting AI Judge Platform Backend...")
sys.path.insert(0, '/workspace/ai-judge-mvp/backend')

try:
    import uvicorn
    from main import app
    
    print("Server starting on http://0.0.0.0:8001")
    uvicorn.run(app, host='0.0.0.0', port=8001, log_level="info")
except ImportError as e:
    print(f"Import error: {e}")
    print("Please install dependencies manually:")
    print("pip install python-jose[cryptography]==3.3.0 bcrypt==4.0.1 email-validator==2.3.0")
    sys.exit(1)
