import { NextRequest, NextResponse } from 'next/server';
import { createPayPalPayment } from '@/lib/services/paypalService';
import dbService from '@/lib/services/dbService';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { booking_id } = body;

    if (!booking_id) {
      return NextResponse.json({ error: 'Booking ID is required' }, { status: 400 });
    }

    // Get booking details
    const booking = dbService.bookings.getById(parseInt(booking_id));
    if (!booking) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
    }

    // Check if booking is already paid
    if (booking.payment_status === 'PAID') {
      return NextResponse.json({ error: 'Booking is already paid' }, { status: 400 });
    }

    // Check if booking is cancelled
    if (booking.booking_status === 'CANCELLED') {
      return NextResponse.json({ error: 'Cannot pay for cancelled booking' }, { status: 400 });
    }

    // Create PayPal payment
    const paymentData = {
      amount: booking.total_amount,
      currency: 'THB',
      description: `Boat Tour Booking - ${booking.tour_type_name || 'Tour'} (${booking.booking_reference})`,
      bookingId: booking.booking_reference,
      returnUrl: `${process.env.NEXTAUTH_URL}/booking/payment/success?booking_id=${booking_id}`,
      cancelUrl: `${process.env.NEXTAUTH_URL}/booking/payment/cancel?booking_id=${booking_id}`,
    };

    const paymentResponse = await createPayPalPayment(paymentData);

    // Update booking with payment ID
    dbService.bookings.update(parseInt(booking_id), {
      payment_transaction_id: paymentResponse.paymentId,
      payment_method: 'PAYPAL',
      payment_status: 'PENDING'
    });

    return NextResponse.json({
      success: true,
      data: {
        payment_id: paymentResponse.paymentId,
        approval_url: paymentResponse.approvalUrl,
        booking_reference: booking.booking_reference,
        amount: booking.total_amount,
        currency: 'THB'
      }
    });

  } catch (error) {
    console.error('Error creating payment:', error);
    return NextResponse.json(
      { error: 'Failed to create payment. Please try again.' },
      { status: 500 }
    );
  }
}