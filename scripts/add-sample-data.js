// Script to add sample data for admin dashboard testing
const Database = require('better-sqlite3');
const path = require('path');

// Initialize database connection
const dbPath = path.join(process.cwd(), 'database', 'boat_booking_dev.db');
const db = new Database(dbPath);

// Enable foreign keys
db.pragma('foreign_keys = ON');

console.log('Adding sample data for admin dashboard...');

try {
  // Add tour types
  console.log('Adding tour types...');
  const tourTypes = [
    {
      name: 'Island Hopping',
      description: 'Visit multiple beautiful islands in one day',
      base_price: 75.00,
      duration_minutes: 480, // 8 hours
      max_capacity: 20,
      is_active: 1
    },
    {
      name: 'Sunset Cruise',
      description: 'Romantic sunset cruise with dinner',
      base_price: 65.00,
      duration_minutes: 180, // 3 hours
      max_capacity: 15,
      is_active: 1
    },
    {
      name: 'Snorkeling Adventure',
      description: 'Explore underwater coral reefs',
      base_price: 55.00,
      duration_minutes: 240, // 4 hours
      max_capacity: 18,
      is_active: 1
    },
    {
      name: 'Fishing Charter',
      description: 'Deep sea fishing experience',
      base_price: 90.00,
      duration_minutes: 360, // 6 hours
      max_capacity: 12,
      is_active: 1
    }
  ];

  const insertTourType = db.prepare(`
    INSERT INTO tour_types (name, description, base_price, duration_minutes, max_capacity, is_active)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  for (const tourType of tourTypes) {
    insertTourType.run(
      tourType.name,
      tourType.description,
      tourType.base_price,
      tourType.duration_minutes,
      tourType.max_capacity,
      tourType.is_active
    );
  }

  // Add tour schedules for the next 2 weeks
  console.log('Adding tour schedules...');
  const today = new Date();
  const schedules = [];

  // Generate schedules for the next 14 days
  for (let i = 1; i <= 14; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);
    const dateStr = date.toISOString().split('T')[0];

    // Morning tour (9:00 AM)
    schedules.push({
      tour_type_id: 1, // Island Hopping
      boat_id: 1, // Ocean Explorer
      departure_date: dateStr,
      departure_time: '09:00',
      available_seats: 18,
      price_per_seat: 75.00,
      status: 'ACTIVE'
    });

    // Afternoon tour (2:00 PM)
    schedules.push({
      tour_type_id: 3, // Snorkeling Adventure
      boat_id: 2, // Sea Breeze
      departure_date: dateStr,
      departure_time: '14:00',
      available_seats: 15,
      price_per_seat: 55.00,
      status: 'ACTIVE'
    });

    // Evening tour (6:00 PM) - only on weekends
    if (date.getDay() === 0 || date.getDay() === 6) { // Sunday or Saturday
      schedules.push({
        tour_type_id: 2, // Sunset Cruise
        boat_id: 3, // Wave Rider
        departure_date: dateStr,
        departure_time: '18:00',
        available_seats: 12,
        price_per_seat: 65.00,
        status: 'ACTIVE'
      });
    }

    // Fishing charter (7:00 AM) - every 3rd day
    if (i % 3 === 0) {
      schedules.push({
        tour_type_id: 4, // Fishing Charter
        boat_id: 1, // Ocean Explorer
        departure_date: dateStr,
        departure_time: '07:00',
        available_seats: 10,
        price_per_seat: 90.00,
        status: 'ACTIVE'
      });
    }
  }

  const insertSchedule = db.prepare(`
    INSERT INTO tour_schedules (tour_type_id, boat_id, departure_date, departure_time, available_seats, price_per_seat, status)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  for (const schedule of schedules) {
    insertSchedule.run(
      schedule.tour_type_id,
      schedule.boat_id,
      schedule.departure_date,
      schedule.departure_time,
      schedule.available_seats,
      schedule.price_per_seat,
      schedule.status
    );
  }

  // Add sample bookings
  console.log('Adding sample bookings...');
  const bookings = [
    {
      booking_reference: 'BK001',
      customer_id: 1,
      tour_schedule_id: 1,
      number_of_passengers: 2,
      total_amount: 150.00,
      booking_status: 'CONFIRMED',
      payment_status: 'PAID',
      payment_method: 'PayPal',
      payment_transaction_id: 'TXN001'
    },
    {
      booking_reference: 'BK002',
      customer_id: 2,
      tour_schedule_id: 2,
      number_of_passengers: 1,
      total_amount: 55.00,
      booking_status: 'PENDING',
      payment_status: 'PENDING',
      payment_method: null,
      payment_transaction_id: null
    },
    {
      booking_reference: 'BK003',
      customer_id: 3,
      tour_schedule_id: 3,
      number_of_passengers: 4,
      total_amount: 260.00,
      booking_status: 'CONFIRMED',
      payment_status: 'PAID',
      payment_method: 'PayPal',
      payment_transaction_id: 'TXN002'
    },
    {
      booking_reference: 'BK004',
      customer_id: 1,
      tour_schedule_id: 4,
      number_of_passengers: 2,
      total_amount: 130.00,
      booking_status: 'COMPLETED',
      payment_status: 'PAID',
      payment_method: 'PayPal',
      payment_transaction_id: 'TXN003'
    },
    {
      booking_reference: 'BK005',
      customer_id: 2,
      tour_schedule_id: 5,
      number_of_passengers: 3,
      total_amount: 195.00,
      booking_status: 'CONFIRMED',
      payment_status: 'PAID',
      payment_method: 'Credit Card',
      payment_transaction_id: 'TXN004'
    }
  ];

  const insertBooking = db.prepare(`
    INSERT INTO bookings (booking_reference, customer_id, tour_schedule_id, number_of_passengers, total_amount, booking_status, payment_status, payment_method, payment_transaction_id)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const booking of bookings) {
    insertBooking.run(
      booking.booking_reference,
      booking.customer_id,
      booking.tour_schedule_id,
      booking.number_of_passengers,
      booking.total_amount,
      booking.booking_status,
      booking.payment_status,
      booking.payment_method,
      booking.payment_transaction_id
    );
  }

  // Update available seats for booked schedules
  console.log('Updating available seats...');
  const updateSeats = db.prepare(`
    UPDATE tour_schedules 
    SET available_seats = available_seats - ?
    WHERE id = ?
  `);

  for (const booking of bookings) {
    updateSeats.run(booking.number_of_passengers, booking.tour_schedule_id);
  }

  console.log('Sample data added successfully!');
  console.log(`- ${tourTypes.length} tour types added`);
  console.log(`- ${schedules.length} tour schedules added`);
  console.log(`- ${bookings.length} bookings added`);

} catch (error) {
  console.error('Error adding sample data:', error);
} finally {
  db.close();
}