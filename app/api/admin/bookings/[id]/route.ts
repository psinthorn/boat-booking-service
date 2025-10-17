import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

// GET - Fetch single booking
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const bookingResult = await query(`
      SELECT 
        b.*,
        ti.name as tour_name,
        ti.short_description as tour_description,
        ti.featured_image,
        ts.departure_time,
        ts.return_time,
        boat.name as boat_name,
        boat.capacity
      FROM bookings b
      JOIN tour_schedules ts ON b.tour_schedule_id = ts.id
      JOIN tour_items ti ON ts.tour_item_id = ti.id
      JOIN boats boat ON ts.boat_id = boat.id
      WHERE b.id = ?
    `, [params.id]);

    if (bookingResult.rows.length === 0) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
    }

    return NextResponse.json(bookingResult.rows[0]);
  } catch (error) {
    console.error('Error fetching booking:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// PUT - Update booking
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const data = await request.json();
    
    const {
      customer_name,
      customer_email,
      customer_phone,
      number_of_guests,
      special_requests,
      status,
      payment_status,
      total_amount
    } = data;

    // Validate required fields
    if (!customer_name || !customer_email || !number_of_guests || !status || !payment_status) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Update booking
    const updateResult = await query(`
      UPDATE bookings 
      SET 
        customer_name = ?,
        customer_email = ?,
        customer_phone = ?,
        number_of_guests = ?,
        special_requests = ?,
        status = ?,
        payment_status = ?,
        total_amount = ?,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `, [
      customer_name,
      customer_email,
      customer_phone || null,
      number_of_guests,
      special_requests || null,
      status,
      payment_status,
      total_amount,
      params.id
    ]);

    if (updateResult.changes === 0) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
    }

    // Fetch updated booking
    const updatedBookingResult = await query(`
      SELECT 
        b.*,
        ti.name as tour_name,
        ts.departure_time,
        boat.name as boat_name
      FROM bookings b
      JOIN tour_schedules ts ON b.tour_schedule_id = ts.id
      JOIN tour_items ti ON ts.tour_item_id = ti.id
      JOIN boats boat ON ts.boat_id = boat.id
      WHERE b.id = ?
    `, [params.id]);

    return NextResponse.json({
      message: 'Booking updated successfully',
      booking: updatedBookingResult.rows[0]
    });
  } catch (error) {
    console.error('Error updating booking:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// DELETE - Delete booking
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Check if booking exists
    const bookingResult = await query('SELECT id FROM bookings WHERE id = ?', [params.id]);
    
    if (bookingResult.rows.length === 0) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
    }

    // Delete booking
    const deleteResult = await query('DELETE FROM bookings WHERE id = ?', [params.id]);

    if (deleteResult.changes === 0) {
      return NextResponse.json({ error: 'Failed to delete booking' }, { status: 500 });
    }

    return NextResponse.json({ message: 'Booking deleted successfully' });
  } catch (error) {
    console.error('Error deleting booking:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}