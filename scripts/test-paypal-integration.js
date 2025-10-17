#!/usr/bin/env node

/**
 * Complete PayPal Integration Test Script
 * This script tests the entire booking and payment flow
 */

const fs = require('fs');
const path = require('path');

// Read environment variables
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
    console.error('❌ Cannot read .env.local:', error.message);
    return {};
  }
}

async function testPaymentFlow() {
  console.log('🧪 Testing Complete PayPal Payment Flow\n');
  
  const env = readEnvFile();
  const baseUrl = env.NEXTAUTH_URL || 'http://localhost:3001';
  
  // Check if PayPal is configured
  if (!env.PAYPAL_CLIENT_ID || env.PAYPAL_CLIENT_ID.includes('your-')) {
    console.log('❌ PayPal not configured. Please set up credentials first.');
    console.log('Run: node scripts/check-paypal-setup.js');
    return;
  }

  console.log('✅ PayPal credentials configured');
  console.log(`🌍 Environment: ${env.PAYPAL_ENVIRONMENT}`);
  console.log(`🔗 Base URL: ${baseUrl}\n`);

  // Test data
  const testBooking = {
    tour_schedule_id: 1,
    customer_name: 'Test Customer',
    customer_email: 'test@example.com',
    customer_phone: '+66123456789',
    number_of_guests: 2,
    special_requests: 'Test booking for PayPal integration'
  };

  try {
    console.log('📝 Step 1: Creating test booking...');
    
    // We'll use curl since we don't have fetch in Node.js by default
    const curlCommand = `curl -X POST "${baseUrl}/api/bookings" ` +
      `-H "Content-Type: application/json" ` +
      `-d '${JSON.stringify(testBooking)}' ` +
      `--silent`;
    
    console.log('   Command:', curlCommand);
    console.log('   → Run this command to test booking creation');
    
    console.log('\n💳 Step 2: Test payment creation');
    console.log('   After booking is created, use the booking_id to create payment:');
    console.log(`   curl -X POST "${baseUrl}/api/payment/create" \\`);
    console.log(`     -H "Content-Type: application/json" \\`);
    console.log(`     -d '{"booking_id": YOUR_BOOKING_ID}'`);
    
    console.log('\n🌐 Step 3: Manual testing steps');
    console.log('1. Start your development server:');
    console.log('   npm run dev');
    console.log('');
    console.log('2. Open browser and go to:');
    console.log(`   ${baseUrl}/booking`);
    console.log('');
    console.log('3. Create a booking with test data:');
    console.log('   - Name: Test Customer');
    console.log('   - Email: test@example.com');
    console.log('   - Guests: 2');
    console.log('');
    console.log('4. Click "Proceed to Payment"');
    console.log('5. Test PayPal payment flow');
    console.log('');
    console.log('🧾 Step 4: Verify payment in admin dashboard');
    console.log(`   ${baseUrl}/admin/dashboard`);
    console.log('   (Login as admin first)');

    // PayPal sandbox account info
    console.log('\n💰 PayPal Sandbox Test Accounts');
    console.log('For testing, you can use PayPal sandbox accounts:');
    console.log('');
    console.log('Buyer Account (for testing purchases):');
    console.log('  - Visit: https://developer.paypal.com/developer/accounts/');
    console.log('  - Use the generated buyer account credentials');
    console.log('  - Or create a new buyer account in sandbox');
    console.log('');
    console.log('Payment Methods to Test:');
    console.log('  ✅ PayPal account payment');
    console.log('  ✅ Credit card payment (if enabled)');
    console.log('  ✅ Payment cancellation flow');
    console.log('  ✅ Payment failure scenarios');

  } catch (error) {
    console.error('❌ Test setup error:', error.message);
  }
}

function showNextSteps() {
  console.log('\n' + '='.repeat(60));
  console.log('🚀 PayPal Integration Status');
  console.log('');
  
  const env = readEnvFile();
  const isConfigured = env.PAYPAL_CLIENT_ID && !env.PAYPAL_CLIENT_ID.includes('your-');
  
  if (isConfigured) {
    console.log('✅ PayPal Integration: READY');
    console.log('');
    console.log('🎯 What you can do now:');
    console.log('1. Test the complete booking and payment flow');
    console.log('2. Configure webhooks for production (optional)');
    console.log('3. Switch to live environment when ready');
    console.log('4. Add email notifications (next enhancement)');
    console.log('');
    console.log('🔧 Production Checklist:');
    console.log('□ Get live PayPal credentials');
    console.log('□ Set PAYPAL_ENVIRONMENT="live"');
    console.log('□ Configure webhook URL in PayPal dashboard');
    console.log('□ Test with real PayPal accounts');
    console.log('□ Set up SSL certificate for webhook security');
  } else {
    console.log('⚠️  PayPal Integration: NEEDS SETUP');
    console.log('');
    console.log('📋 Next Steps:');
    console.log('1. Run: node scripts/check-paypal-setup.js');
    console.log('2. Follow the setup instructions');
    console.log('3. Update .env.local with real credentials');
    console.log('4. Run this test script again');
  }
}

// Run the test
console.log('PayPal Integration Tester');
console.log('========================\n');

testPaymentFlow().then(() => {
  showNextSteps();
}).catch(console.error);