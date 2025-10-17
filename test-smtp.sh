#!/bin/bash

echo "Testing SMTP registration with your server..."

response=$(curl -s -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "smtp.test@samui-transfers.com",
    "password": "testpass123",
    "name": "SMTP Test User",
    "phone": "+66987654321"
  }')

echo "API Response:"
echo "$response"
echo ""

# Check if user was created in database
echo "Checking database for created user..."
sqlite3 database/boat_booking_dev.db -header -column \
  "SELECT email, name, email_verified, verification_token FROM regular_users WHERE email = 'smtp.test@samui-transfers.com';"