#!/bin/bash

echo "Killing any process on port 8000..."
fuser -k 8000/tcp 2>/dev/null || echo "No process found"

sleep 2

echo "Starting backend server..."
cd /workspace/ai-judge-mvp/backend
/usr/bin/python3 main.py
