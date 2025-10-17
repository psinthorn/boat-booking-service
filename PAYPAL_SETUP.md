# PayPal Integration Setup Guide

## Step 1: Create PayPal Developer Account

1. Go to https://developer.paypal.com/
2. Sign in with your PayPal account (or create one)
3. Click "Create App" in the dashboard

## Step 2: Create a Sandbox Application

1. Choose "Sandbox" environment for testing
2. Set Application Name: "Boat Booking Service"
3. Select "Default Application" for sandbox account
4. Check these features:
   - ✅ Accept payments
   - ✅ Send payouts (optional)
   - ✅ Checkout experience (recommended)

## Step 3: Get Your Credentials

After creating the app, you'll see:
- **Client ID**: Something like `AeB7QbE3l1XwB5vQ...`
- **Client Secret**: Something like `EOJ2S-Z6OoN_le_KS...`

## Step 4: Update Environment Variables

Add these to your `.env.local` file:

```bash
# PayPal Configuration
PAYPAL_CLIENT_ID="your-client-id-here"
PAYPAL_CLIENT_SECRET="your-client-secret-here"
PAYPAL_ENVIRONMENT="sandbox"
```

## Step 5: Webhook Configuration (Optional for now)

1. In PayPal Developer Dashboard → Your App → Webhooks
2. Add webhook URL: `https://yourdomain.com/api/payment/webhook`
3. Select these events:
   - PAYMENT.CAPTURE.COMPLETED
   - PAYMENT.CAPTURE.DENIED
   - CHECKOUT.ORDER.APPROVED

## Test Sandbox Accounts

PayPal provides test accounts:
- **Buyer Account**: Use for testing purchases
- **Seller Account**: Your business account (automatically configured)

You can find these in: Dashboard → Sandbox → Accounts