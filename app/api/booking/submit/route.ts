import { NextRequest, NextResponse } from 'next/server';
import { createBooking, type BookingData } from '@/lib/services/bookingService';

// Input validation schema
interface BookingSubmissionRequest {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  lineUserId?: string;
  inventoryId: number;
  seatCount: number;
  bookingDate: string;
  specialRequests?: string;
}

// Validate and sanitize input data
function validateBookingData(data: any): BookingData {
  // Required fields validation
  if (!data.customerName || typeof data.customerName !== 'string') {
    throw new Error('Customer name is required and must be a string');
  }
  
  if (!data.customerEmail || typeof data.customerEmail !== 'string') {
    throw new Error('Customer email is required and must be a string');
  }
  
  if (!data.customerPhone || typeof data.customerPhone !== 'string') {
    throw new Error('Customer phone is required and must be a string');
  }
  
  if (!data.inventoryId || typeof data.inventoryId !== 'number') {
    throw new Error('Inventory ID is required and must be a number');
  }
  
  if (!data.seatCount || typeof data.seatCount !== 'number' || data.seatCount <= 0) {
    throw new Error('Seat count is required and must be a positive number');
  }
  
  if (!data.bookingDate || typeof data.bookingDate !== 'string') {
    throw new Error('Booking date is required and must be a string');
  }

  // Email format validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(data.customerEmail)) {
    throw new Error('Invalid email format');
  }

  // Phone format validation (basic)
  const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
  if (!phoneRegex.test(data.customerPhone.replace(/[\s\-\(\)]/g, ''))) {
    throw new Error('Invalid phone number format');
  }

  // Date validation
  const bookingDate = new Date(data.bookingDate);
  if (isNaN(bookingDate.getTime())) {
    throw new Error('Invalid booking date format');
  }

  // Check if booking date is in the future
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (bookingDate < today) {
    throw new Error('Booking date must be in the future');
  }

  return {
    customerName: data.customerName.trim(),
    customerEmail: data.customerEmail.trim().toLowerCase(),
    customerPhone: data.customerPhone.trim(),
    lineUserId: data.lineUserId?.trim() || undefined,
    inventoryId: parseInt(data.inventoryId.toString()),
    seatCount: parseInt(data.seatCount.toString()),
    bookingDate: data.bookingDate,
    specialRequests: data.specialRequests?.trim() || undefined
  };
}

// Google Form Submission Handler (Phase 3)
export async function POST(request: NextRequest) {
  try {
    // Parse request body
    const body = await request.json();
    console.log('Booking submission received:', {
      customerEmail: body.customerEmail,
      inventoryId: body.inventoryId,
      seatCount: body.seatCount
    });

    // Validate and sanitize booking data
    const bookingData = validateBookingData(body);

    // Step 1: Call createBooking() from bookingService
    const bookingResult = await createBooking(bookingData);

    console.log('Booking created successfully:', {
      bookingId: bookingResult.bookingId,
      totalAmount: bookingResult.totalAmount,
      customerEmail: bookingData.customerEmail
    });

    // Step 2: Handle success (200)
    return NextResponse.json({
      success: true,
      message: 'Booking created successfully',
      data: {
        bookingId: bookingResult.bookingId,
        totalAmount: bookingResult.totalAmount,
        paymentLink: bookingResult.paymentLink,
        status: bookingResult.status
      }
    }, { status: 200 });

  } catch (error) {
    console.error('Booking submission error:', error);
    
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    
    // Step 3: Handle specific error cases
    
    // Inventory full or insufficient seats (409 Conflict)
    if (errorMessage.includes('Insufficient seats') || 
        errorMessage.includes('insufficient availability') ||
        errorMessage.includes('Failed to reserve seats')) {
      return NextResponse.json({
        success: false,
        error: 'INVENTORY_FULL',
        message: 'Sorry, there are not enough seats available for your requested booking. Please try a different date or reduce the number of seats.',
        details: errorMessage
      }, { status: 409 });
    }
    
    // Validation errors (400 Bad Request)
    if (errorMessage.includes('required') || 
        errorMessage.includes('Invalid') ||
        errorMessage.includes('must be')) {
      return NextResponse.json({
        success: false,
        error: 'VALIDATION_ERROR',
        message: 'Please check your booking information and try again.',
        details: errorMessage
      }, { status: 400 });
    }
    
    // Trip not found (404 Not Found)
    if (errorMessage.includes('not found')) {
      return NextResponse.json({
        success: false,
        error: 'TRIP_NOT_FOUND',
        message: 'The selected trip is no longer available. Please choose a different trip.',
        details: errorMessage
      }, { status: 404 });
    }
    
    // Payment service errors (502 Bad Gateway)
    if (errorMessage.includes('PayPal') || errorMessage.includes('payment')) {
      return NextResponse.json({
        success: false,
        error: 'PAYMENT_ERROR',
        message: 'There was an issue setting up payment processing. Please try again later.',
        details: errorMessage
      }, { status: 502 });
    }
    
    // General server errors (500 Internal Server Error)
    return NextResponse.json({
      success: false,
      error: 'INTERNAL_ERROR',
      message: 'An unexpected error occurred while processing your booking. Please try again later.',
      details: process.env.NODE_ENV === 'development' ? errorMessage : 'Internal server error'
    }, { status: 500 });
  }
}

// Handle unsupported methods
export async function GET() {
  return NextResponse.json({
    success: false,
    error: 'METHOD_NOT_ALLOWED',
    message: 'GET method is not supported for booking submissions. Use POST instead.'
  }, { status: 405 });
}

export async function PUT() {
  return NextResponse.json({
    success: false,
    error: 'METHOD_NOT_ALLOWED',
    message: 'PUT method is not supported for booking submissions. Use POST instead.'
  }, { status: 405 });
}

export async function DELETE() {
  return NextResponse.json({
    success: false,
    error: 'METHOD_NOT_ALLOWED',
    message: 'DELETE method is not supported for booking submissions.'
  }, { status: 405 });
}