#!/bin/bash

echo "Starting backend server on port 8001..."
cd /workspace/ai-judge-mvp/backend
/usr/bin/python3 -c "
import uvicorn
import sys
sys.path.insert(0, '/workspace/ai-judge-mvp/backend')
from main import app

if __name__ == '__main__':
    uvicorn.run(app, host='0.0.0.0', port=8001)
"
