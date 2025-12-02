#!/bin/bash

echo "Installing with python3 -m pip..."
python3 -m pip install --quiet python-jose[cryptography] passlib[bcrypt] fastapi uvicorn python-multipart pydantic email-validator python-dotenv

echo "Verifying installation..."
python3 -c "from jose import jwt; print('✓ jose installed'); from passlib.context import CryptContext; print('✓ passlib installed')"

echo "Starting server..."
cd /workspace/ai-judge-mvp/backend
python3 main.py
