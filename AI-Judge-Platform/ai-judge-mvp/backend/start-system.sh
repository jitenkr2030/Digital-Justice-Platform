#!/bin/bash

echo "Using system Python..."
/usr/bin/python3 -m pip install --quiet python-jose[cryptography] passlib[bcrypt] fastapi uvicorn python-multipart pydantic email-validator python-dotenv

echo "Verifying..."
/usr/bin/python3 -c "from jose import jwt; from passlib.context import CryptContext; print('✓ Dependencies installed')"

echo "Starting server..."
cd /workspace/ai-judge-mvp/backend
/usr/bin/python3 main.py
