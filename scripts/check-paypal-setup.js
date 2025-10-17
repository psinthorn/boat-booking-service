#!/usr/bin/env node

/**
 * Simple PayPal Setup Checker
 * No external dependencies required
 */

const fs = require('fs');
const path = require('path');

function readEnvFile() {
  try {
    const envPath = path.join(process.cwd(), '.env.local');
    const content = fs.readFileSync(envPath, 'utf8');
    
    const env = {};
    content.split('\n').forEach(line => {
      const match = line.match(/^([^#][^=]*?)=(.*)$/);
      if (match) {
        const key = match[1].trim();
        const value = match[2].trim().replace(/^["']|["']$/g, '');
        env[key] = value;
      }
    });
    
    return env;
  } catch (error) {
    console.error('❌ Cannot read .env.local file:', error.message);
    return {};
  }
}

function main() {
  console.log('🔍 PayPal Configuration Checker\n');
  
  const env = readEnvFile();
  
  const checks = [
    {
      key: 'PAYPAL_CLIENT_ID',
      required: true,
      test: (val) => val && val.length > 20 && !val.includes('your-') && !val.includes('your_')
    },
    {
      key: 'PAYPAL_CLIENT_SECRET', 
      required: true,
      test: (val) => val && val.length > 20 && !val.includes('your-') && !val.includes('your_')
    },
    {
      key: 'PAYPAL_ENVIRONMENT',
      required: true,
      test: (val) => ['sandbox', 'live'].includes(val)
    },
    {
      key: 'NEXTAUTH_URL',
      required: true,
      test: (val) => val && val.startsWith('http')
    }
  ];
  
  let allGood = true;
  
  checks.forEach(check => {
    const value = env[check.key];
    const exists = !!value;
    const valid = exists && check.test(value);
    
    const icon = valid ? '✅' : (exists ? '⚠️' : '❌');
    const status = valid ? 'OK' : (exists ? 'Invalid' : 'Missing');
    
    console.log(`${icon} ${check.key}: ${status}`);
    
    if (check.required && !valid) {
      allGood = false;
      
      if (check.key.startsWith('PAYPAL_')) {
        if (!exists || value.includes('your')) {
          console.log(`   → Update with real PayPal credential from developer.paypal.com`);
        }
      }
    }
  });
  
  console.log('\n' + '='.repeat(60));
  
  if (allGood) {
    console.log('🎉 Configuration complete! PayPal integration ready to test.');
    console.log('\nTest steps:');
    console.log('1. Make sure dev server is running: npm run dev');
    console.log('2. Visit: http://localhost:3001/booking');
    console.log('3. Create a booking and test payment flow');
  } else {
    console.log('⚠️  Please complete PayPal setup:');
    console.log('\n📋 Setup Instructions:');
    console.log('1. Go to https://developer.paypal.com/');
    console.log('2. Sign in and create a new app');
    console.log('3. Choose "Sandbox" environment');
    console.log('4. Copy Client ID and Secret');
    console.log('5. Update .env.local with real credentials');
    console.log('\nReplace these lines in .env.local:');
    console.log('PAYPAL_CLIENT_ID="your-actual-client-id"');
    console.log('PAYPAL_CLIENT_SECRET="your-actual-secret"');
    console.log('PAYPAL_ENVIRONMENT="sandbox"');
  }
  
  // Show current PayPal environment info
  if (env.PAYPAL_ENVIRONMENT) {
    console.log(`\n🌍 Environment: ${env.PAYPAL_ENVIRONMENT}`);
    if (env.PAYPAL_ENVIRONMENT === 'sandbox') {
      console.log('   → Perfect for testing with fake money');
    } else {
      console.log('   → Live environment - real money transactions!');
    }
  }
}

main();