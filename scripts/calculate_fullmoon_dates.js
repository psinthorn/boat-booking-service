// Full Moon Dates Calculator
// This script calculates full moon dates for 2025 and 2026

// Full moon dates for 2025 (remaining months from October)
const fullMoons2025 = [
  '2025-10-17', // October
  '2025-11-15', // November  
  '2025-12-15'  // December
];

// Full moon dates for 2026 (complete year)
const fullMoons2026 = [
  '2026-01-13', // January
  '2026-02-11', // February
  '2026-03-13', // March
  '2026-04-11', // April
  '2026-05-11', // May
  '2026-06-09', // June
  '2026-07-09', // July
  '2026-08-07', // August
  '2026-09-06', // September
  '2026-10-05', // October
  '2026-11-04', // November
  '2026-12-04'  // December
];

// Combine all dates
const allFullMoonDates = [...fullMoons2025, ...fullMoons2026];

console.log('Full Moon Dates for Fullmoon Party Tours:');
console.log('=====================================');
console.log('2025 Remaining Dates:');
fullMoons2025.forEach(date => console.log(`  ${date}`));
console.log('\n2026 All Dates:');
fullMoons2026.forEach(date => console.log(`  ${date}`));
console.log(`\nTotal: ${allFullMoonDates.length} full moon dates`);

// Generate SQL for inserting tour schedules
console.log('\nSQL INSERT statements for Fullmoon Party schedules:');
console.log('================================================');

allFullMoonDates.forEach(date => {
  const departureTime = `${date} 19:00:00`; // 7 PM start
  const returnTime = `${date} 23:00:00`;    // 11 PM end (4 hours)
  
  console.log(`INSERT INTO tour_schedules (tour_type_id, boat_id, departure_time, return_time, available_spots, price_per_person, status) VALUES (5, 1, '${departureTime}', '${returnTime}', 50, 4500, 'SCHEDULED');`);
});