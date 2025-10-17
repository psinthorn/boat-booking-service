import { NextRequest, NextResponse } from 'next/server';
import { capturePayPalPayment } from '@/lib/services/paypalService';
import dbService from '@/lib/services/dbService';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { order_id, booking_id } = body;

    if (!order_id || !booking_id) {
      return NextResponse.json(
        { error: 'Order ID and Booking ID are required' },
        { status: 400 }
      );
    }

    // Get booking details
    const booking = dbService.bookings.getById(parseInt(booking_id));
    if (!booking) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
    }

    // Check if payment is already completed
    if (booking.payment_status === 'PAID') {
      return NextResponse.json({
        success: true,
        message: 'Payment already completed',
        data: {
          booking_reference: booking.booking_reference,
          payment_status: 'PAID'
        }
      });
    }

    // Capture the PayPal payment
    const captureResult = await capturePayPalPayment(order_id);

    if (captureResult.status === 'COMPLETED') {
      // Update booking status
      dbService.bookings.update(parseInt(booking_id), {
        payment_status: 'PAID',
        booking_status: 'CONFIRMED',
        payment_transaction_id: order_id
      });

      // Get updated booking details
      const updatedBooking = dbService.bookings.getById(parseInt(booking_id));

      return NextResponse.json({
        success: true,
        message: 'Payment completed successfully',
        data: {
          booking_reference: booking.booking_reference,
          payment_status: 'PAID',
          booking_status: 'CONFIRMED',
          payment_id: order_id,
          capture_id: captureResult.purchase_units?.[0]?.payments?.captures?.[0]?.id,
          booking_details: updatedBooking
        }
      });
    } else {
      // Payment failed
      dbService.bookings.update(parseInt(booking_id), {
        payment_status: 'FAILED'
      });

      return NextResponse.json(
        { error: 'Payment was not completed successfully' },
        { status: 400 }
      );
    }

  } catch (error) {
    console.error('Error capturing payment:', error);
    return NextResponse.json(
      { error: 'Failed to process payment. Please contact support.' },
      { status: 500 }
    );
  }
}

// Handle GET requests for payment success redirects
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const orderId = searchParams.get('order_id');
    const bookingId = searchParams.get('booking_id');

    if (!orderId || !bookingId) {
      return NextResponse.redirect(`${process.env.NEXTAUTH_URL}/booking/payment/error`);
    }

    // Auto-capture the payment and redirect to success page
    try {
      const captureResponse = await fetch(`${process.env.NEXTAUTH_URL}/api/payment/capture`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          order_id: orderId,
          booking_id: bookingId
        })
      });

      if (captureResponse.ok) {
        return NextResponse.redirect(`${process.env.NEXTAUTH_URL}/booking/payment/success?booking_id=${bookingId}`);
      } else {
        return NextResponse.redirect(`${process.env.NEXTAUTH_URL}/booking/payment/error?booking_id=${bookingId}`);
      }
    } catch (error) {
      console.error('Error in payment redirect:', error);
      return NextResponse.redirect(`${process.env.NEXTAUTH_URL}/booking/payment/error?booking_id=${bookingId}`);
    }

  } catch (error) {
    console.error('Error in payment success handler:', error);
    return NextResponse.redirect(`${process.env.NEXTAUTH_URL}/booking/payment/error`);
  }
}