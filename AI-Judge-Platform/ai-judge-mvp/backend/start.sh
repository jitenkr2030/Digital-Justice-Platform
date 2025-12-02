#!/bin/bash

echo "Installing dependencies..."
pip install --quiet python-jose[cryptography] passlib[bcrypt] python-multipart email-validator

echo "Starting backend server..."
cd /workspace/ai-judge-mvp/backend
python3 main.py
