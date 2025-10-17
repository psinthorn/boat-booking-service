import { NextRequest, NextResponse } from 'next/server';
import dbService from '@/lib/services/dbService';
import crypto from 'crypto';

// PayPal webhook event types we handle
const SUPPORTED_EVENTS = {
  CHECKOUT_ORDER_COMPLETED: 'CHECKOUT.ORDER.COMPLETED',
  PAYMENT_CAPTURE_COMPLETED: 'PAYMENT.CAPTURE.COMPLETED'
};

interface PayPalWebhookEvent {
  id: string;
  event_type: string;
  create_time: string;
  resource_type: string;
  resource: {
    id: string;
    status: string;
    purchase_units?: Array<{
      reference_id?: string;
      custom_id?: string;
      description?: string;
      amount?: {
        currency_code: string;
        value: string;
      };
    }>;
    payer?: {
      email_address?: string;
      name?: {
        given_name?: string;
        surname?: string;
      };
    };
  };
}

function verifyWebhookSignature(body: string, headers: Headers): boolean {
  // TODO: Implement PayPal webhook signature verification
  // For now, we'll skip signature verification in development
  if (process.env.NODE_ENV === 'development') {
    console.log('Skipping webhook signature verification in development');
    return true;
  }
  
  // In production, you should verify the webhook signature
  const webhookId = process.env.PAYPAL_WEBHOOK_ID;
  const signature = headers.get('paypal-transmission-sig');
  const certId = headers.get('paypal-cert-id');
  const timestamp = headers.get('paypal-transmission-time');
  
  if (!webhookId || !signature || !certId || !timestamp) {
    return false;
  }
  
  // PayPal signature verification logic would go here
  return true;
}

function extractBookingReference(event: PayPalWebhookEvent): string | null {
  try {
    if (event.resource.purchase_units && event.resource.purchase_units.length > 0) {
      const purchaseUnit = event.resource.purchase_units[0];
      
      // Check reference_id (our booking reference)
      if (purchaseUnit.reference_id) {
        return purchaseUnit.reference_id;
      }
      
      // Extract from description
      if (purchaseUnit.description) {
        const match = purchaseUnit.description.match(/\(([^)]+)\)$/);
        if (match && match[1]) {
          return match[1];
        }
      }
    }
    
    return null;
  } catch (error) {
    console.error('Error extracting booking reference:', error);
    return null;
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.text();
    const headers = request.headers;
    
    // Verify webhook signature
    if (!verifyWebhookSignature(body, headers)) {
      console.error('Invalid webhook signature');
      return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
    }
    
    const event: PayPalWebhookEvent = JSON.parse(body);
    
    console.log('Received PayPal webhook:', {
      id: event.id,
      type: event.event_type,
      resource_id: event.resource.id
    });
    
    // Handle different event types
    switch (event.event_type) {
      case SUPPORTED_EVENTS.CHECKOUT_ORDER_COMPLETED:
      case SUPPORTED_EVENTS.PAYMENT_CAPTURE_COMPLETED:
        await handlePaymentCompleted(event);
        break;
        
      default:
        console.log('Unhandled webhook event type:', event.event_type);
        return NextResponse.json({ message: 'Event type not handled' }, { status: 200 });
    }
    
    return NextResponse.json({ message: 'Webhook processed successfully' }, { status: 200 });
    
  } catch (error) {
    console.error('Error processing PayPal webhook:', error);
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 });
  }
}

async function handlePaymentCompleted(event: PayPalWebhookEvent): Promise<void> {
  const bookingReference = extractBookingReference(event);
  
  if (!bookingReference) {
    throw new Error('Could not extract booking reference from webhook');
  }
  
  console.log('Processing payment completion for booking reference:', bookingReference);
  
  // Find booking by reference
  const bookings = dbService.bookings.getAll();
  const booking = bookings.find(b => b.booking_reference === bookingReference);
  
  if (!booking) {
    throw new Error(`Booking not found for reference: ${bookingReference}`);
  }
  
  // Check if already processed
  if (booking.payment_status === 'PAID') {
    console.log('Payment already processed for booking:', bookingReference);
    return;
  }
  
  // Update booking status
  const updateSuccess = dbService.bookings.update(booking.id, {
    payment_status: 'PAID',
    booking_status: 'CONFIRMED',
    payment_transaction_id: event.resource.id
  });
  
  if (!updateSuccess) {
    throw new Error('Failed to update booking status');
  }
  
  console.log('Payment completed successfully for booking:', bookingReference);
  
  // TODO: Add notification and voucher generation
  // await sendBookingConfirmation(booking);
  // await generateVoucher(booking);
}