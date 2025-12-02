#!/bin/bash

echo "=== Testing AI Judge Platform Authentication System ==="
echo ""

# Test 1: Health Check
echo "1. Testing Health Check..."
curl -s http://localhost:8001/health | python3 -m json.tool
echo ""
echo ""

# Test 2: Register a new user
echo "2. Testing User Registration..."
REGISTER_RESPONSE=$(curl -s -X POST http://localhost:8001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "testuser@example.com",
    "password": "TestPass123",
    "full_name": "Test User",
    "role": "user",
    "phone": "+1234567890"
  }')
echo "$REGISTER_RESPONSE" | python3 -m json.tool
ACCESS_TOKEN=$(echo "$REGISTER_RESPONSE" | python3 -c "import sys, json; print(json.load(sys.stdin).get('access_token', ''))" 2>/dev/null)
echo ""
echo ""

# Test 3: Login with the created user
echo "3. Testing User Login..."
LOGIN_RESPONSE=$(curl -s -X POST http://localhost:8001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "testuser@example.com",
    "password": "TestPass123"
  }')
echo "$LOGIN_RESPONSE" | python3 -m json.tool
if [ -z "$ACCESS_TOKEN" ]; then
  ACCESS_TOKEN=$(echo "$LOGIN_RESPONSE" | python3 -c "import sys, json; print(json.load(sys.stdin).get('access_token', ''))" 2>/dev/null)
fi
echo ""
echo ""

# Test 4: Get current user info
echo "4. Testing Get Current User (Protected Route)..."
curl -s -X GET http://localhost:8001/api/auth/me \
  -H "Authorization: Bearer $ACCESS_TOKEN" | python3 -m json.tool
echo ""
echo ""

# Test 5: Create a case (Protected Route)
echo "5. Testing Create Case (Protected Route)..."
curl -s -X POST http://localhost:8001/api/cases \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Test Authentication Case",
    "description": "Testing the authentication system with a sample case",
    "amount_disputed": 5000,
    "case_type": "contract_dispute",
    "priority": "medium"
  }' | python3 -m json.tool
echo ""
echo ""

# Test 6: Get user cases
echo "6. Testing Get User Cases (Protected Route)..."
curl -s -X GET http://localhost:8001/api/cases \
  -H "Authorization: Bearer $ACCESS_TOKEN" | python3 -m json.tool
echo ""
echo ""

echo "=== All Tests Completed ==="
