const Database = require('better-sqlite3');
const path = require('path');

// Initialize SQLite database
const dbPath = path.join(__dirname, 'database', 'boat_booking_dev.db');
const db = new Database(dbPath);

console.log('Adding sample data for testing...');

try {
  // Add more boats with comprehensive data
  const insertBoat = db.prepare(`
    INSERT OR IGNORE INTO boats (id, name, type, capacity, description, amenities, hourly_rate, daily_rate, maintenance_status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertBoat.run(1, 'Sea Explorer', 'Speedboat', 12, 'Fast and comfortable speedboat perfect for island hopping', 'Air conditioning, Sound system, Snorkeling gear', 2500, 15000, 'OPERATIONAL');
  insertBoat.run(2, 'Ocean Princess', 'Luxury Yacht', 20, 'Premium yacht with full amenities for exclusive tours', 'Full bar, Gourmet kitchen, Sun deck, Jacuzzi', 5000, 35000, 'OPERATIONAL');
  insertBoat.run(3, 'Island Hopper', 'Longtail', 8, 'Traditional Thai longtail boat for authentic experience', 'Traditional Thai design, Local captain', 1500, 8000, 'OPERATIONAL');
  insertBoat.run(4, 'Sunset Dream', 'Catamaran', 16, 'Stable catamaran ideal for sunset cruises', 'Large deck space, Comfortable seating, Bar service', 3200, 20000, 'OPERATIONAL');
  insertBoat.run(5, 'Adventure Seeker', 'Sport Fisher', 6, 'Professional fishing boat for deep sea adventures', 'Fishing equipment, Fish finder, Cooler', 2800, 16000, 'MAINTENANCE');

  console.log('✓ Added sample boats');

  // Add sample tour schedules for the next few days
  const insertSchedule = db.prepare(`
    INSERT OR IGNORE INTO tour_schedules (id, tour_type_id, boat_id, departure_time, return_time, available_spots, price_per_person, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  // Get tomorrow's date
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(9, 0, 0, 0); // 9 AM

  const nextDay = new Date();
  nextDay.setDate(nextDay.getDate() + 2);
  nextDay.setHours(14, 0, 0, 0); // 2 PM

  const dayAfter = new Date();
  dayAfter.setDate(dayAfter.getDate() + 3);
  dayAfter.setHours(17, 0, 0, 0); // 5 PM

  // Island Hopping Tours
  insertSchedule.run(1, 1, 1, tomorrow.toISOString(), new Date(tomorrow.getTime() + 8*60*60*1000).toISOString(), 10, 2500, 'SCHEDULED');
  insertSchedule.run(2, 1, 3, nextDay.toISOString(), new Date(nextDay.getTime() + 8*60*60*1000).toISOString(), 6, 2200, 'SCHEDULED');

  // Sunset Cruises
  insertSchedule.run(3, 2, 2, dayAfter.toISOString(), new Date(dayAfter.getTime() + 3*60*60*1000).toISOString(), 15, 3500, 'SCHEDULED');
  insertSchedule.run(4, 2, 4, dayAfter.toISOString(), new Date(dayAfter.getTime() + 3*60*60*1000).toISOString(), 12, 3200, 'SCHEDULED');

  // Fishing Trips
  const fishingDay = new Date();
  fishingDay.setDate(fishingDay.getDate() + 4);
  fishingDay.setHours(6, 0, 0, 0); // 6 AM

  insertSchedule.run(5, 3, 5, fishingDay.toISOString(), new Date(fishingDay.getTime() + 6*60*60*1000).toISOString(), 4, 2800, 'SCHEDULED');

  // Snorkeling Adventures
  const snorkelDay = new Date();
  snorkelDay.setDate(snorkelDay.getDate() + 1);
  snorkelDay.setHours(10, 30, 0, 0); // 10:30 AM

  insertSchedule.run(6, 4, 1, snorkelDay.toISOString(), new Date(snorkelDay.getTime() + 4*60*60*1000).toISOString(), 8, 1800, 'SCHEDULED');

  console.log('✓ Added sample tour schedules');

  // Add sample customers
  const insertCustomer = db.prepare(`
    INSERT OR IGNORE INTO customers (id, email, name, phone, nationality)
    VALUES (?, ?, ?, ?, ?)
  `);

  insertCustomer.run(1, 'demo@customer.com', 'Demo Customer', '+66-123-456-789', 'Thailand');
  insertCustomer.run(2, 'test@email.com', 'Test User', '+1-555-123-4567', 'USA');

  console.log('✓ Added sample customers');

  console.log('\n🎉 Sample data added successfully!');
  console.log('Ready for testing boat inventory and booking system!');

} catch (error) {
  console.error('Error adding sample data:', error);
} finally {
  db.close();
}