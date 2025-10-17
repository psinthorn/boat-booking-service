// Core Booking Logic (Phase 3)
import { query } from '../db';
import { deductSeats, restoreSeats, getAvailableInventory } from './inventoryService';
import { createPayPalPayment } from './paypalService';
import { syncToGoogleSheets } from './googleSheetService';
import { sendBookingConfirmation } from './notificationService';

export interface BookingData {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  lineUserId?: string;
  inventoryId: number;
  seatCount: number;
  bookingDate: string;
  specialRequests?: string;
}

export interface Booking extends BookingData {
  id: string;
  totalAmount: number;
  status: 'pending' | 'confirmed' | 'cancelled';
  paymentStatus: 'pending' | 'completed' | 'failed';
  paymentLink?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BookingResult {
  bookingId: string;
  totalAmount: number;
  paymentLink: string;
  status: string;
}

/**
 * 🎯 Complete booking creation with all required steps
 * 1. Deduct seats from inventory
 * 2. Calculate total price
 * 3. Insert booking into database
 * 4. Generate PayPal payment link
 * 5. Update database with payment link
 * 6. Sync to Google Sheets
 * 7. Send booking confirmation
 */
export async function createBooking(bookingData: BookingData): Promise<BookingResult> {
  let bookingId: string = '';
  let seatsDeducted = false;
  
  try {
    // Step 1: Get inventory details and validate availability
    const inventory = await getAvailableInventory();
    const selectedInventory = inventory.find(item => item.id === bookingData.inventoryId);
    
    if (!selectedInventory) {
      throw new Error('Selected trip not found');
    }
    
    if (selectedInventory.availableSeats < bookingData.seatCount) {
      throw new Error('Insufficient seats available');
    }
    
    // Step 2: Calculate total price
    const totalAmount = selectedInventory.pricePerSeat * bookingData.seatCount;
    
    // Step 3: Deduct seats from inventory
    const seatDeducted = await deductSeats(bookingData.inventoryId, bookingData.seatCount);
    
    if (!seatDeducted) {
      throw new Error('Failed to reserve seats - insufficient availability');
    }
    seatsDeducted = true;

    // Step 4: Insert booking into database
    const bookingResult = await query(
      `INSERT INTO bookings (customer_name, customer_email, customer_phone, line_user_id,
       inventory_id, seat_count, total_amount, booking_date, special_requests, 
       status, payment_status, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'pending', 'pending', NOW(), NOW()) 
       RETURNING id`,
      [
        bookingData.customerName,
        bookingData.customerEmail,
        bookingData.customerPhone,
        bookingData.lineUserId || null,
        bookingData.inventoryId,
        bookingData.seatCount,
        totalAmount,
        bookingData.bookingDate,
        bookingData.specialRequests || null
      ]
    );

    bookingId = bookingResult.rows[0].id;

    // Step 5: Generate PayPal payment link
    const paymentData = {
      amount: totalAmount,
      currency: 'USD',
      description: `Boat Trip Booking - ${selectedInventory.name}`,
      bookingId: bookingId,
      returnUrl: `${process.env.APP_URL}/booking/pay/${bookingId}?status=success`,
      cancelUrl: `${process.env.APP_URL}/booking/pay/${bookingId}?status=cancelled`
    };

    const paymentResponse = await createPayPalPayment(paymentData);

    // Step 6: Update database with payment link
    await query(
      'UPDATE bookings SET payment_link = $1, payment_id = $2, updated_at = NOW() WHERE id = $3',
      [paymentResponse.approvalUrl, paymentResponse.paymentId, bookingId]
    );

    // Step 7: Sync to Google Sheets
    const googleSheetData = {
      bookingId: bookingId,
      customerName: bookingData.customerName,
      customerEmail: bookingData.customerEmail,
      customerPhone: bookingData.customerPhone,
      lineId: bookingData.lineUserId || '',
      bookingDate: bookingData.bookingDate,
      seatCount: bookingData.seatCount,
      totalAmount: totalAmount,
      paymentStatus: 'pending',
      salesType: 'ONLINE',
      companyName: '',
      taxId: '',
      bookingStatus: 'pending',
      createdAt: new Date().toISOString()
    };

    await syncToGoogleSheets(googleSheetData);

    // Step 8: Send booking confirmation notification
    const confirmationData = {
      bookingId: bookingId,
      customerName: bookingData.customerName,
      customerEmail: bookingData.customerEmail,
      customerPhone: bookingData.customerPhone,
      lineUserId: bookingData.lineUserId,
      tripName: selectedInventory.name,
      tripDate: selectedInventory.date,
      tripTime: selectedInventory.time,
      seatCount: bookingData.seatCount,
      totalAmount: totalAmount,
      bookingStatus: 'pending'
    };

    await sendBookingConfirmation(confirmationData);

    console.log('Booking created successfully:', {
      bookingId,
      customerEmail: bookingData.customerEmail,
      totalAmount,
      paymentLink: paymentResponse.approvalUrl
    });

    // Return booking result
    return {
      bookingId: bookingId,
      totalAmount: totalAmount,
      paymentLink: paymentResponse.approvalUrl,
      status: 'pending'
    };

  } catch (error) {
    console.error('Error creating booking:', error);
    
    // Rollback: Restore seats and clean up if needed
    if (seatsDeducted) {
      try {
        await restoreSeats(bookingData.inventoryId, bookingData.seatCount);
        console.log('Seats restored during rollback');
      } catch (rollbackError) {
        console.error('Error restoring seats during rollback:', rollbackError);
      }
    }
    
    if (bookingId) {
      try {
        await query('DELETE FROM bookings WHERE id = $1', [bookingId]);
        console.log('Booking record cleaned up during rollback:', bookingId);
      } catch (rollbackError) {
        console.error('Error cleaning up booking during rollback:', rollbackError);
      }
    }
    
    throw new Error(`Failed to create booking: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function getBooking(bookingId: string): Promise<Booking | null> {
  try {
    const result = await query(
      'SELECT * FROM bookings WHERE id = $1',
      [bookingId]
    );

    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];
    return {
      id: row.id,
      customerName: row.customer_name,
      customerEmail: row.customer_email,
      customerPhone: row.customer_phone,
      inventoryId: row.inventory_id,
      seatCount: row.seat_count,
      totalAmount: row.total_amount,
      bookingDate: row.booking_date,
      status: row.status,
      paymentStatus: row.payment_status,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  } catch (error) {
    console.error('Error fetching booking:', error);
    throw new Error('Failed to fetch booking');
  }
}

export async function updateBookingStatus(
  bookingId: string, 
  status: Booking['status'], 
  paymentStatus?: Booking['paymentStatus']
): Promise<boolean> {
  try {
    const updateFields = ['status = $2', 'updated_at = NOW()'];
    const params = [bookingId, status];

    if (paymentStatus) {
      updateFields.push('payment_status = $3');
      params.push(paymentStatus);
    }

    const result = await query(
      `UPDATE bookings SET ${updateFields.join(', ')} WHERE id = $1`,
      params
    );

    return (result.rowCount ?? 0) > 0;
  } catch (error) {
    console.error('Error updating booking status:', error);
    throw new Error('Failed to update booking status');
  }
}