#!/usr/bin/env python3
import subprocess
import sys

# Install dependencies
print("Installing dependencies...")
subprocess.check_call([
    sys.executable, "-m", "pip", "install", "--break-system-packages",
    "python-jose[cryptography]==3.3.0",
    "bcrypt==4.0.1",
    "email-validator==2.3.0"
])

print("Starting server...")
import uvicorn
sys.path.insert(0, '/workspace/ai-judge-mvp/backend')
from main import app

if __name__ == '__main__':
    uvicorn.run(app, host='0.0.0.0', port=8001)
