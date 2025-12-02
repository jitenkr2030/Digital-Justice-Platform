#!/bin/bash

echo "Step 1: Installing python-jose..."
pip install --quiet python-jose[cryptography]

echo "Step 2: Installing passlib..."
pip install --quiet passlib[bcrypt]

echo "Step 3: Installing other dependencies..."
pip install --quiet fastapi uvicorn python-multipart pydantic email-validator python-dotenv

echo "Step 4: Verifying installation..."
python3 -c "from jose import jwt; print('✓ jose module installed successfully')"

echo "Step 5: Starting backend server..."
cd /workspace/ai-judge-mvp/backend
python3 main.py
