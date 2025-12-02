#!/bin/bash

echo "Installing authentication dependencies..."
pip install -q -r /workspace/ai-judge-mvp/backend/requirements-auth.txt

echo "Starting backend server..."
cd /workspace/ai-judge-mvp/backend
python3 main.py
