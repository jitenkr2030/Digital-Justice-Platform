#!/bin/bash

echo "Installing dependencies in sandbox environment..."
/usr/bin/python3 -m pip install --break-system-packages --quiet python-jose[cryptography] passlib[bcrypt] fastapi uvicorn python-multipart pydantic email-validator python-dotenv

echo "Verifying installation..."
/usr/bin/python3 -c "from jose import jwt; from passlib.context import CryptContext; print('✓ All dependencies installed successfully')"

echo "Starting FastAPI server on port 8000..."
cd /workspace/ai-judge-mvp/backend
/usr/bin/python3 main.py
