#!/bin/bash
python3 -m pip install --break-system-packages \
    python-jose[cryptography]==3.3.0 \
    bcrypt==4.0.1 \
    email-validator==2.3.0
