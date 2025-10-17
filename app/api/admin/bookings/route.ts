// All bookings API endpoint with CRUD operations
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]/route';
import dbService from '@/lib/services/dbService';

export async function GET(request: NextRequest) {
  try {
    // Check authentication
    const session = await getServerSession(authOptions);
    if (!session?.user?.role) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get all bookings
    const bookings = dbService.bookings.getAll();
    
    return NextResponse.json({
      success: true,
      data: bookings
    });

  } catch (error) {
    console.error('Error fetching bookings:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    // Check authentication
    const session = await getServerSession(authOptions);
    if (!session?.user?.role) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check permissions - only certain roles can create bookings
    const userRole = session.user.role;
    const canCreateBooking = ['SUPER_ADMIN', 'INVENTORY_MANAGER', 'AGENT'].includes(userRole);
    if (!canCreateBooking) {
      return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
    }

    const body = await request.json();
    
    // Validate required fields
    const requiredFields = ['booking_reference', 'customer_id', 'tour_schedule_id', 'number_of_passengers', 'total_amount'];
    for (const field of requiredFields) {
      if (!body[field]) {
        return NextResponse.json({ error: `Missing required field: ${field}` }, { status: 400 });
      }
    }

    // Create booking
    const bookingId = dbService.bookings.create({
      booking_reference: body.booking_reference,
      customer_id: body.customer_id,
      tour_schedule_id: body.tour_schedule_id,
      number_of_passengers: body.number_of_passengers,
      total_amount: body.total_amount,
      booking_status: body.booking_status || 'PENDING',
      payment_status: body.payment_status || 'PENDING',
      payment_method: body.payment_method,
      payment_transaction_id: body.payment_transaction_id,
      special_requests: body.special_requests
    });

    // Get the created booking with joined data
    const newBooking = dbService.bookings.getById(bookingId);
    
    return NextResponse.json({
      success: true,
      data: newBooking
    }, { status: 201 });

  } catch (error) {
    console.error('Error creating booking:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}