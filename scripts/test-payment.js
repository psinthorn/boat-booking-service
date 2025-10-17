#!/usr/bin/env node

/**
 * Simple test script to verify PayPal integration
 * Run with: node scripts/test-payment.js
 */

const fetch = require('node-fetch');

const BASE_URL = 'http://localhost:3000';

async function testPaymentFlow() {
  console.log('🧪 Testing PayPal Payment Integration...\n');

  try {
    // 1. First, let's create a test booking
    console.log('1. Creating test booking...');
    
    const bookingResponse = await fetch(`${BASE_URL}/api/bookings`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        tour_schedule_id: 1, // Assuming we have a schedule with ID 1
        customer_name: 'Test Customer',
        customer_email: 'test@example.com',
        customer_phone: '+66123456789',
        number_of_guests: 2,
        special_requests: 'Test booking for payment flow'
      })
    });

    if (!bookingResponse.ok) {
      const error = await bookingResponse.text();
      console.error('❌ Failed to create booking:', error);
      return;
    }

    const bookingResult = await bookingResponse.json();
    console.log('✅ Booking created:', bookingResult.data.booking_reference);
    
    const bookingId = bookingResult.data.booking_id;

    // 2. Create PayPal payment
    console.log('\n2. Creating PayPal payment...');
    
    const paymentResponse = await fetch(`${BASE_URL}/api/payment/create`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        booking_id: bookingId
      })
    });

    if (!paymentResponse.ok) {
      const error = await paymentResponse.text();
      console.error('❌ Failed to create payment:', error);
      return;
    }

    const paymentResult = await paymentResponse.json();
    console.log('✅ PayPal payment created!');
    console.log('   Payment ID:', paymentResult.data.payment_id);
    console.log('   Approval URL:', paymentResult.data.approval_url);

    // 3. Test webhook endpoint (simulate PayPal webhook)
    console.log('\n3. Testing webhook endpoint...');
    
    const webhookResponse = await fetch(`${BASE_URL}/api/payment/webhook`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'PAYPAL-TRANSMISSION-ID': 'test-transmission-id',
        'PAYPAL-CERT-ID': 'test-cert-id',
        'PAYPAL-AUTH-ALGO': 'SHA256withRSA',
        'PAYPAL-TRANSMISSION-SIG': 'test-signature',
        'PAYPAL-TRANSMISSION-TIME': new Date().toISOString(),
      },
      body: JSON.stringify({
        event_type: 'PAYMENT.CAPTURE.COMPLETED',
        resource: {
          id: paymentResult.data.payment_id,
          custom_id: bookingResult.data.booking_reference,
          amount: {
            value: bookingResult.data.total_amount,
            currency_code: 'THB'
          },
          status: 'COMPLETED'
        }
      })
    });

    if (webhookResponse.ok) {
      console.log('✅ Webhook endpoint responding correctly');
    } else {
      console.log('⚠️  Webhook endpoint response:', webhookResponse.status);
    }

    console.log('\n🎉 Payment flow test completed!');
    console.log('\nNext steps:');
    console.log('1. Visit the approval URL to test the full payment flow');
    console.log('2. Configure PayPal webhook URL in your PayPal dashboard');
    console.log('3. Test with real PayPal sandbox accounts');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

// Check if we have required environment variables
function checkEnvironment() {
  const required = ['PAYPAL_CLIENT_ID', 'PAYPAL_CLIENT_SECRET'];
  const missing = required.filter(key => !process.env[key]);
  
  if (missing.length > 0) {
    console.error('❌ Missing required environment variables:');
    missing.forEach(key => console.error(`   - ${key}`));
    console.error('\nPlease check your .env.local file');
    process.exit(1);
  }
}

// Check environment and run test
checkEnvironment();
testPaymentFlow().catch(console.error);