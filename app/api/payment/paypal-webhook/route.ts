import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { verifyPayPalWebhook } from '@/lib/services/paypalService';
import { sendVoucher } from '@/lib/services/notificationService';
import { updateBookingInGoogleSheets } from '@/lib/services/googleSheetService';

// PayPal webhook event types we handle
const SUPPORTED_EVENTS = {
  CHECKOUT_ORDER_COMPLETED: 'CHECKOUT.ORDER.COMPLETED',
  PAYMENT_CAPTURE_COMPLETED: 'PAYMENT.CAPTURE.COMPLETED'
};

// Interface for PayPal webhook payload
interface PayPalWebhookEvent {
  id: string;
  event_type: string;
  create_time: string;
  resource_type: string;
  event_version: string;
  summary: string;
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

// Extract booking ID from PayPal webhook data
function extractBookingId(event: PayPalWebhookEvent): string | null {
  try {
    // Try to get booking ID from purchase units
    if (event.resource.purchase_units && event.resource.purchase_units.length > 0) {
      const purchaseUnit = event.resource.purchase_units[0];
      
      // Check custom_id first (preferred method)
      if (purchaseUnit.custom_id) {
        return purchaseUnit.custom_id;
      }
      
      // Check reference_id as fallback
      if (purchaseUnit.reference_id) {
        return purchaseUnit.reference_id;
      }
      
      // Extract from description if it contains booking ID
      if (purchaseUnit.description) {
        const match = purchaseUnit.description.match(/booking[:\s-]*([A-Za-z0-9\-]+)/i);
        if (match && match[1]) {
          return match[1];
        }
      }
    }
    
    return null;
  } catch (error) {
    console.error('Error extracting booking ID from PayPal webhook:', error);
    return null;
  }
}

// Generate voucher code
function generateVoucherCode(bookingId: string): string {
  const timestamp = Date.now().toString().slice(-6);
  const prefix = 'BOAT';
  return `${prefix}${timestamp}-${bookingId.slice(-4)}`;
}

// Process successful payment
async function processPaymentCompleted(event: PayPalWebhookEvent): Promise<void> {
  const bookingId = extractBookingId(event);
  
  if (!bookingId) {
    throw new Error('Could not extract booking ID from PayPal webhook data');
  }

  console.log('Processing payment completion for booking:', bookingId);

  try {
    // Start database transaction
    await query('BEGIN');

    // Step 1: Get current booking details
    const bookingResult = await query(
      'SELECT * FROM bookings WHERE id = $1',
      [bookingId]
    );

    if (bookingResult.rows.length === 0) {
      throw new Error(`Booking not found: ${bookingId}`);
    }

    const booking = bookingResult.rows[0];

    // Check if already processed
    if (booking.payment_status === 'completed') {
      console.log(`Booking ${bookingId} already marked as paid, skipping`);
      await query('ROLLBACK');
      return;
    }

    // Step 2: Get inventory details for voucher
    const inventoryResult = await query(
      'SELECT * FROM inventory WHERE id = $1',
      [booking.inventory_id]
    );

    if (inventoryResult.rows.length === 0) {
      throw new Error(`Inventory not found for booking: ${bookingId}`);
    }

    const inventory = inventoryResult.rows[0];

    // Step 3: Update booking status to 'Paid'
    const updateResult = await query(
      `UPDATE bookings 
       SET payment_status = 'completed', 
           status = 'confirmed',
           payment_completed_at = NOW(),
           updated_at = NOW()
       WHERE id = $1`,
      [bookingId]
    );

    if ((updateResult.rowCount ?? 0) === 0) {
      throw new Error(`Failed to update booking status for: ${bookingId}`);
    }

    // Commit the transaction
    await query('COMMIT');

    console.log(`Successfully updated booking ${bookingId} to paid status`);

    // Step 4: Update Google Sheets (non-blocking)
    try {
      await updateBookingInGoogleSheets(bookingId, {
        paymentStatus: 'completed',
        bookingStatus: 'confirmed'
      });
    } catch (sheetsError) {
      console.error('Error updating Google Sheets:', sheetsError);
      // Don't fail the whole process for Google Sheets errors
    }

    // Step 5: Generate and send voucher
    const voucherCode = generateVoucherCode(bookingId);
    
    const voucherData = {
      bookingId: bookingId,
      customerName: booking.customer_name,
      customerEmail: booking.customer_email,
      customerPhone: booking.customer_phone,
      lineUserId: booking.line_user_id,
      voucherCode: voucherCode,
      tripName: inventory.name,
      tripDate: inventory.date,
      tripTime: inventory.time,
      seatCount: booking.seat_count,
      totalAmount: booking.total_amount,
      qrCodeUrl: `${process.env.APP_URL}/voucher/qr/${voucherCode}` // QR code endpoint
    };

    await sendVoucher(voucherData);

    console.log(`Voucher sent successfully for booking ${bookingId}`);

  } catch (error) {
    // Rollback on any error
    await query('ROLLBACK');
    console.error('Error processing payment completion:', error);
    throw error;
  }
}

// PayPal Webhook Handler (Phase 4)
export async function POST(request: NextRequest) {
  try {
    console.log('PayPal webhook received');

    // Get raw body and headers for verification
    const body = await request.text();
    const headers = Object.fromEntries(request.headers.entries());

    // Step 1: Verify PayPal webhook signature
    const isValidWebhook = await verifyPayPalWebhook(headers, body);
    
    if (!isValidWebhook) {
      console.error('Invalid PayPal webhook signature');
      return NextResponse.json(
        { error: 'Invalid webhook signature' },
        { status: 401 }
      );
    }

    // Parse the webhook payload
    let webhookEvent: PayPalWebhookEvent;
    try {
      webhookEvent = JSON.parse(body);
    } catch (parseError) {
      console.error('Error parsing PayPal webhook payload:', parseError);
      return NextResponse.json(
        { error: 'Invalid JSON payload' },
        { status: 400 }
      );
    }

    console.log('PayPal webhook event:', {
      id: webhookEvent.id,
      event_type: webhookEvent.event_type,
      resource_type: webhookEvent.resource_type
    });

    // Step 2: Filter for CHECKOUT.ORDER.COMPLETED event type
    if (webhookEvent.event_type === SUPPORTED_EVENTS.CHECKOUT_ORDER_COMPLETED ||
        webhookEvent.event_type === SUPPORTED_EVENTS.PAYMENT_CAPTURE_COMPLETED) {
      
      // Verify the payment was successful
      if (webhookEvent.resource.status === 'COMPLETED' || 
          webhookEvent.resource.status === 'APPROVED') {
        
        await processPaymentCompleted(webhookEvent);
        
        return NextResponse.json({
          status: 'success',
          message: 'Payment processed successfully',
          event_id: webhookEvent.id
        });
      } else {
        console.log('Payment not completed, status:', webhookEvent.resource.status);
        return NextResponse.json({
          status: 'ignored',
          message: 'Payment not completed',
          event_id: webhookEvent.id
        });
      }
    } else {
      // Log other event types but don't process them
      console.log('Unhandled PayPal event type:', webhookEvent.event_type);
      return NextResponse.json({
        status: 'ignored',
        message: 'Event type not processed',
        event_type: webhookEvent.event_type
      });
    }

  } catch (error) {
    console.error('PayPal webhook error:', error);
    
    // Return appropriate error response
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    
    // Database-related errors
    if (errorMessage.includes('not found') || errorMessage.includes('Booking not found')) {
      return NextResponse.json({
        error: 'Booking not found',
        message: 'The booking associated with this payment could not be found'
      }, { status: 404 });
    }
    
    // General server error
    return NextResponse.json({
      error: 'Internal server error',
      message: 'Failed to process PayPal webhook',
      details: process.env.NODE_ENV === 'development' ? errorMessage : undefined
    }, { status: 500 });
  }
}

// Handle unsupported HTTP methods
export async function GET() {
  return NextResponse.json({
    error: 'Method not allowed',
    message: 'PayPal webhook only supports POST requests'
  }, { status: 405 });
}

export async function PUT() {
  return NextResponse.json({
    error: 'Method not allowed',
    message: 'PayPal webhook only supports POST requests'
  }, { status: 405 });
}

export async function DELETE() {
  return NextResponse.json({
    error: 'Method not allowed',
    message: 'PayPal webhook only supports POST requests'
  }, { status: 405 });
}