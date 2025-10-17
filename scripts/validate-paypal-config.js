#!/usr/bin/env node

/**
 * PayPal Configuration Validation Script
 * Run: node scripts/validate-paypal-config.js
 */

require('dotenv').config({ path: '.env.local' });

function validateEnvironment() {
  console.log('🔍 Validating PayPal Configuration...\n');

  const checks = [
    {
      name: 'PAYPAL_CLIENT_ID',
      value: process.env.PAYPAL_CLIENT_ID,
      required: true,
      validate: (val) => val && val.length > 20 && !val.includes('your-')
    },
    {
      name: 'PAYPAL_CLIENT_SECRET',
      value: process.env.PAYPAL_CLIENT_SECRET,
      required: true,
      validate: (val) => val && val.length > 20 && !val.includes('your-')
    },
    {
      name: 'PAYPAL_ENVIRONMENT',
      value: process.env.PAYPAL_ENVIRONMENT,
      required: true,
      validate: (val) => ['sandbox', 'live'].includes(val)
    },
    {
      name: 'NEXTAUTH_URL',
      value: process.env.NEXTAUTH_URL,
      required: true,
      validate: (val) => val && val.startsWith('http')
    },
    {
      name: 'NEXTAUTH_SECRET',
      value: process.env.NEXTAUTH_SECRET,
      required: true,
      validate: (val) => val && val.length >= 32
    }
  ];

  let allValid = true;

  checks.forEach(check => {
    const exists = !!check.value;
    const valid = exists && check.validate(check.value);
    const status = valid ? '✅' : (exists ? '⚠️' : '❌');
    
    console.log(`${status} ${check.name}: ${exists ? (valid ? 'OK' : 'Invalid format') : 'Missing'}`);
    
    if (check.required && !valid) {
      allValid = false;
    }

    // Show hints for common issues
    if (!valid && check.name.startsWith('PAYPAL_')) {
      if (!exists) {
        console.log(`   → Add ${check.name} to your .env.local file`);
      } else if (check.value.includes('your-')) {
        console.log(`   → Replace placeholder with actual PayPal credential`);
      } else {
        console.log(`   → Check credential format (should be long alphanumeric string)`);
      }
    }
  });

  console.log('\n' + '='.repeat(50));
  
  if (allValid) {
    console.log('🎉 Configuration looks good! Ready to test PayPal integration.');
    console.log('\nNext steps:');
    console.log('1. Start your development server: npm run dev');
    console.log('2. Visit http://localhost:3001/booking');
    console.log('3. Create a test booking and try payment flow');
  } else {
    console.log('⚠️  Please fix the configuration issues above.');
    console.log('\nTo get PayPal credentials:');
    console.log('1. Visit https://developer.paypal.com/');
    console.log('2. Create a new app in sandbox');
    console.log('3. Copy Client ID and Secret to .env.local');
  }
}

function testPayPalConnection() {
  if (!process.env.PAYPAL_CLIENT_ID || process.env.PAYPAL_CLIENT_ID.includes('your-')) {
    console.log('\n❌ Cannot test PayPal connection: Missing credentials');
    return;
  }

  console.log('\n🔗 Testing PayPal Connection...');
  
  // Import PayPal client
  try {
    const { Client } = require('@paypal/paypal-server-sdk');
    
    const client = new Client({
      clientCredentialsAuthCredentials: {
        oAuthClientId: process.env.PAYPAL_CLIENT_ID,
        oAuthClientSecret: process.env.PAYPAL_CLIENT_SECRET,
      },
      environment: process.env.PAYPAL_ENVIRONMENT === 'live' ? 'production' : 'sandbox',
    });

    console.log('✅ PayPal SDK initialized successfully');
    console.log(`   Environment: ${process.env.PAYPAL_ENVIRONMENT}`);
    console.log(`   Client ID: ${process.env.PAYPAL_CLIENT_ID.substring(0, 10)}...`);
    
  } catch (error) {
    console.log('❌ PayPal SDK Error:', error.message);
  }
}

// Run validation
validateEnvironment();
testPayPalConnection();