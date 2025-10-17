-- Migration to add recurring tour schedules and exceptions
-- Run this with: sqlite3 database/boat_booking_dev.db < database/migrations/add_recurring_tours.sql

-- Table for recurring tour patterns (daily tours)
CREATE TABLE IF NOT EXISTS recurring_tour_patterns (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tour_type_id INTEGER NOT NULL,
    boat_id INTEGER NOT NULL,
    name TEXT NOT NULL, -- e.g., "Morning Snorkeling Daily"
    departure_time TIME NOT NULL, -- Time only (e.g., '09:00:00')
    return_time TIME NOT NULL,
    available_spots INTEGER NOT NULL,
    price_per_person DECIMAL(10,2) NOT NULL,
    days_of_week TEXT NOT NULL DEFAULT '1,2,3,4,5,6,7', -- 1=Monday, 7=Sunday, comma separated
    start_date DATE NOT NULL, -- When this pattern starts
    end_date DATE, -- When this pattern ends (NULL for indefinite)
    status TEXT DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'INACTIVE', 'ARCHIVED')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tour_type_id) REFERENCES tour_types(id),
    FOREIGN KEY (boat_id) REFERENCES boats(id)
);

-- Table for tour schedule exceptions (days when tours are off)
CREATE TABLE IF NOT EXISTS tour_schedule_exceptions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    recurring_pattern_id INTEGER NOT NULL,
    exception_date DATE NOT NULL,
    reason TEXT NOT NULL, -- 'WEATHER', 'MANUAL', 'MAINTENANCE', 'HOLIDAY'
    reason_details TEXT, -- Additional explanation
    created_by TEXT, -- Who created this exception
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (recurring_pattern_id) REFERENCES recurring_tour_patterns(id),
    UNIQUE(recurring_pattern_id, exception_date)
);

-- Insert sample recurring patterns
INSERT OR IGNORE INTO recurring_tour_patterns (
    tour_type_id, boat_id, name, departure_time, return_time, 
    available_spots, price_per_person, days_of_week, start_date
) VALUES
(1, 1, 'Daily Morning Snorkeling', '09:00:00', '12:00:00', 12, 1500.00, '1,2,3,4,5,6,7', '2024-01-01'),
(2, 2, 'Daily Sunset Cruise', '17:00:00', '19:30:00', 20, 2000.00, '1,2,3,4,5,6,7', '2024-01-01'),
(1, 3, 'Weekday Snorkeling Special', '14:00:00', '17:00:00', 8, 1200.00, '1,2,3,4,5', '2024-01-01');

-- Insert sample exceptions
INSERT OR IGNORE INTO tour_schedule_exceptions (
    recurring_pattern_id, exception_date, reason, reason_details, created_by
) VALUES
(1, '2024-10-20', 'WEATHER', 'High winds and rough seas', 'admin'),
(1, '2024-10-25', 'MAINTENANCE', 'Boat engine maintenance', 'admin'),
(2, '2024-10-22', 'MANUAL', 'Private event booking', 'admin');