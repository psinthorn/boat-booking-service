import { NextRequest, NextResponse } from 'next/server';
import dbService from '@/lib/services/dbService';

interface BookingRequest {
  tour_schedule_id: number;
  customer_name: string;
  customer_email: string;
  customer_phone?: string;
  number_of_guests: number;
  special_requests?: string;
}

export async function POST(request: NextRequest) {
  try {
    const body: BookingRequest = await request.json();
    
    // Validate required fields
    const requiredFields: (keyof BookingRequest)[] = ['tour_schedule_id', 'customer_name', 'customer_email', 'number_of_guests'];
    for (const field of requiredFields) {
      if (!body[field]) {
        return NextResponse.json({ error: `Missing required field: ${field}` }, { status: 400 });
      }
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(body.customer_email)) {
      return NextResponse.json({ error: 'Invalid email format' }, { status: 400 });
    }

    // Validate number of guests is positive
    if (body.number_of_guests <= 0 || !Number.isInteger(body.number_of_guests)) {
      return NextResponse.json({ error: 'Number of guests must be a positive integer' }, { status: 400 });
    }

    // Check if tour schedule exists and has availability
    const schedule = dbService.tourSchedules.getById(body.tour_schedule_id);
    if (!schedule) {
      return NextResponse.json({ error: 'Tour schedule not found' }, { status: 404 });
    }

    if (schedule.status !== 'SCHEDULED') {
      return NextResponse.json({ error: 'Tour schedule is not available for booking' }, { status: 400 });
    }

    if (schedule.available_spots < body.number_of_guests) {
      return NextResponse.json({ 
        error: `Not enough spots available. Only ${schedule.available_spots} spots remaining.` 
      }, { status: 400 });
    }

    // Check if departure time is in the future
    const departureDateTime = new Date(schedule.departure_time);
    if (departureDateTime <= new Date()) {
      return NextResponse.json({ error: 'Cannot book tours that have already departed' }, { status: 400 });
    }

    // Create or find customer
    let customer = dbService.customers.getByEmail(body.customer_email);
    if (!customer) {
      const customerId = dbService.customers.create({
        line_user_id: undefined,
        email: body.customer_email,
        name: body.customer_name,
        phone: body.customer_phone,
        nationality: undefined,
        date_of_birth: undefined,
        emergency_contact_name: undefined,
        emergency_contact_phone: undefined,
        dietary_restrictions: undefined,
        medical_conditions: undefined
      });
      customer = dbService.customers.getById(customerId);
    }

    if (!customer) {
      return NextResponse.json({ error: 'Failed to create customer record' }, { status: 500 });
    }

    // Calculate total amount
    const totalAmount = schedule.price_per_person * body.number_of_guests;

    // Create booking
    const bookingId = dbService.bookings.create({
      customer_id: customer.id,
      tour_schedule_id: body.tour_schedule_id,
      number_of_guests: body.number_of_guests,
      total_amount: totalAmount,
      booking_status: 'PENDING',
      payment_status: 'PENDING',
      special_requests: body.special_requests
    });

    // Update available spots
    const newAvailableSpots = schedule.available_spots - body.number_of_guests;
    dbService.tourSchedules.update(body.tour_schedule_id, {
      available_spots: newAvailableSpots
    });

    // Get the created booking with full details
    const booking = dbService.bookings.getById(bookingId);
    
    return NextResponse.json({
      success: true,
      data: {
        booking_id: bookingId,
        customer_id: customer.id,
        tour_schedule_id: body.tour_schedule_id,
        number_of_guests: body.number_of_guests,
        total_amount: totalAmount,
        payment_status: 'PENDING',
        booking_status: 'PENDING',
        special_requests: body.special_requests,
        tour_details: {
          tour_name: schedule.tour_type_name,
          boat_name: schedule.boat_name,
          departure_time: schedule.departure_time,
          return_time: schedule.return_time,
          price_per_person: schedule.price_per_person
        },
        customer_details: {
          name: customer.name,
          email: customer.email,
          phone: customer.phone
        },
        payment_instructions: {
          message: "Please proceed to payment to confirm your booking.",
          payment_url: `/booking/pay/${bookingId}`,
          expires_in_minutes: 15
        }
      }
    }, { status: 201 });

  } catch (error) {
    console.error('Error creating booking:', error);
    return NextResponse.json(
      { error: 'Failed to create booking. Please try again.' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get('email');
    const bookingId = searchParams.get('booking_id');
    
    if (bookingId) {
      // Get specific booking
      const booking = dbService.bookings.getById(parseInt(bookingId));
      if (!booking) {
        return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
      }
      
      return NextResponse.json({
        success: true,
        data: booking
      });
    } else if (email) {
      // Get bookings by customer email
      const customer = dbService.customers.getByEmail(email);
      if (!customer) {
        return NextResponse.json({
          success: true,
          data: [],
          message: 'No bookings found for this email'
        });
      }
      
      const bookings = dbService.bookings.getByCustomer(customer.id);
      return NextResponse.json({
        success: true,
        data: bookings,
        count: bookings.length
      });
    } else {
      return NextResponse.json({ error: 'Please provide either booking_id or email parameter' }, { status: 400 });
    }

  } catch (error) {
    console.error('Error fetching bookings:', error);
    return NextResponse.json(
      { error: 'Failed to fetch bookings' },
      { status: 500 }
    );
  }
}