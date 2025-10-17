-- SQLite Schema for Boat Booking System (Development)
-- Compatible with PostgreSQL schema but adapted for SQLite

-- Admin Users Table
CREATE TABLE admin_users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    name TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('SUPER_ADMIN', 'INVENTORY_MANAGER', 'AGENT', 'FINANCE')),
    is_active INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    last_login DATETIME
);

-- Create indexes for admin_users
CREATE INDEX idx_admin_users_email ON admin_users(email);
CREATE INDEX idx_admin_users_role ON admin_users(role);

-- Tour Types Table
CREATE TABLE tour_types (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    base_price DECIMAL(10,2) NOT NULL,
    duration_minutes INTEGER NOT NULL,
    max_capacity INTEGER NOT NULL,
    is_active INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Boats Table
CREATE TABLE boats (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    capacity INTEGER NOT NULL,
    is_active INTEGER DEFAULT 1,
    maintenance_status TEXT DEFAULT 'OPERATIONAL' CHECK (maintenance_status IN ('OPERATIONAL', 'MAINTENANCE', 'OUT_OF_SERVICE')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Tour Schedules Table
CREATE TABLE tour_schedules (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tour_type_id INTEGER REFERENCES tour_types(id) ON DELETE CASCADE,
    boat_id INTEGER REFERENCES boats(id) ON DELETE CASCADE,
    departure_date DATE NOT NULL,
    departure_time TIME NOT NULL,
    available_seats INTEGER NOT NULL,
    price_per_seat DECIMAL(10,2) NOT NULL,
    status TEXT DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'CANCELLED', 'COMPLETED')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for tour_schedules
CREATE INDEX idx_tour_schedules_date ON tour_schedules(departure_date);
CREATE INDEX idx_tour_schedules_status ON tour_schedules(status);
CREATE INDEX idx_tour_schedules_tour_type ON tour_schedules(tour_type_id);
CREATE INDEX idx_tour_schedules_boat ON tour_schedules(boat_id);

-- Customers Table
CREATE TABLE customers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    line_user_id TEXT UNIQUE,
    email TEXT,
    name TEXT NOT NULL,
    phone TEXT,
    nationality TEXT,
    date_of_birth DATE,
    emergency_contact_name TEXT,
    emergency_contact_phone TEXT,
    dietary_restrictions TEXT,
    medical_conditions TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for customers
CREATE INDEX idx_customers_line_user_id ON customers(line_user_id);
CREATE INDEX idx_customers_email ON customers(email);
CREATE INDEX idx_customers_phone ON customers(phone);

-- B2B Business Users Table
CREATE TABLE b2b_users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    company_name TEXT NOT NULL,
    contact_person TEXT NOT NULL,
    phone TEXT,
    business_type TEXT CHECK (business_type IN ('TRAVEL_AGENCY', 'HOTEL', 'CRUISE_LINE', 'CORPORATE')),
    credit_limit DECIMAL(10,2) DEFAULT 0.00,
    discount_rate DECIMAL(5,2) DEFAULT 0.00,
    is_active INTEGER DEFAULT 1,
    approval_status TEXT DEFAULT 'PENDING' CHECK (approval_status IN ('PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED')),
    approved_by INTEGER REFERENCES admin_users(id),
    approved_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    last_login DATETIME
);

-- Create indexes for b2b_users
CREATE INDEX idx_b2b_users_email ON b2b_users(email);
CREATE INDEX idx_b2b_users_approval_status ON b2b_users(approval_status);
CREATE INDEX idx_b2b_users_business_type ON b2b_users(business_type);

-- Regular Users Table (for individual customers who want accounts)
CREATE TABLE regular_users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    name TEXT NOT NULL,
    phone TEXT,
    date_of_birth DATE,
    nationality TEXT,
    is_active INTEGER DEFAULT 1,
    email_verified INTEGER DEFAULT 0,
    verification_token TEXT,
    verification_expires DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    last_login DATETIME
);

-- Create indexes for regular_users
CREATE INDEX idx_regular_users_email ON regular_users(email);
CREATE INDEX idx_regular_users_verification_token ON regular_users(verification_token);

-- Bookings Table
CREATE TABLE bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    booking_reference TEXT UNIQUE NOT NULL,
    customer_id INTEGER REFERENCES customers(id) ON DELETE CASCADE,
    tour_schedule_id INTEGER REFERENCES tour_schedules(id) ON DELETE CASCADE,
    number_of_passengers INTEGER NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL,
    booking_status TEXT DEFAULT 'PENDING' CHECK (booking_status IN ('PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED', 'NO_SHOW')),
    payment_status TEXT DEFAULT 'PENDING' CHECK (payment_status IN ('PENDING', 'PAID', 'REFUNDED', 'FAILED')),
    payment_method TEXT,
    payment_transaction_id TEXT,
    special_requests TEXT,
    cancellation_reason TEXT,
    cancelled_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for bookings
CREATE INDEX idx_bookings_reference ON bookings(booking_reference);
CREATE INDEX idx_bookings_customer ON bookings(customer_id);
CREATE INDEX idx_bookings_schedule ON bookings(tour_schedule_id);
CREATE INDEX idx_bookings_status ON bookings(booking_status);
CREATE INDEX idx_bookings_payment_status ON bookings(payment_status);
CREATE INDEX idx_bookings_created_at ON bookings(created_at);

-- Booking Passengers Table
CREATE TABLE booking_passengers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    booking_id INTEGER REFERENCES bookings(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    age INTEGER,
    nationality TEXT,
    dietary_restrictions TEXT,
    medical_conditions TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for booking_passengers
CREATE INDEX idx_booking_passengers_booking ON booking_passengers(booking_id);

-- Payment Transactions Table
CREATE TABLE payment_transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    booking_id INTEGER REFERENCES bookings(id) ON DELETE CASCADE,
    payment_provider TEXT NOT NULL,
    transaction_id TEXT NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    currency TEXT DEFAULT 'USD',
    status TEXT NOT NULL CHECK (status IN ('PENDING', 'COMPLETED', 'FAILED', 'REFUNDED')),
    provider_response TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for payment_transactions
CREATE INDEX idx_payment_transactions_booking ON payment_transactions(booking_id);
CREATE INDEX idx_payment_transactions_transaction_id ON payment_transactions(transaction_id);
CREATE INDEX idx_payment_transactions_status ON payment_transactions(status);

-- Notifications Table
CREATE TABLE notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    booking_id INTEGER REFERENCES bookings(id) ON DELETE CASCADE,
    notification_type TEXT NOT NULL CHECK (notification_type IN ('EMAIL', 'SMS', 'LINE')),
    recipient TEXT NOT NULL,
    subject TEXT,
    message TEXT NOT NULL,
    status TEXT DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'SENT', 'FAILED')),
    sent_at DATETIME,
    error_message TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for notifications
CREATE INDEX idx_notifications_booking ON notifications(booking_id);
CREATE INDEX idx_notifications_type ON notifications(notification_type);
CREATE INDEX idx_notifications_status ON notifications(status);

-- Google Sheets Sync Log Table
CREATE TABLE sheets_sync_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    entity_type TEXT NOT NULL,
    entity_id INTEGER NOT NULL,
    action TEXT NOT NULL CHECK (action IN ('CREATE', 'UPDATE', 'DELETE')),
    sync_status TEXT DEFAULT 'PENDING' CHECK (sync_status IN ('PENDING', 'SUCCESS', 'FAILED')),
    error_message TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    synced_at DATETIME
);

-- Create indexes for sheets_sync_log
CREATE INDEX idx_sheets_sync_log_entity ON sheets_sync_log(entity_type, entity_id);
CREATE INDEX idx_sheets_sync_log_status ON sheets_sync_log(sync_status);

-- Audit Log Table
CREATE TABLE audit_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    user_email TEXT,
    action TEXT NOT NULL,
    entity_type TEXT,
    entity_id INTEGER,
    old_values TEXT,
    new_values TEXT,
    ip_address TEXT,
    user_agent TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for audit_log
CREATE INDEX idx_audit_log_user ON audit_log(user_id);
CREATE INDEX idx_audit_log_entity ON audit_log(entity_type, entity_id);
CREATE INDEX idx_audit_log_created_at ON audit_log(created_at);

-- Insert default admin user (password: admin123)
INSERT INTO admin_users (email, password_hash, name, role) VALUES 
('admin@boatbooking.com', '$2b$10$bYOUVVLmh4e3d6O9svm8TOsiDD0yafYVVZ6CubMsfGje0k15973pq', 'System Administrator', 'SUPER_ADMIN');

-- Insert sample B2B users (password: b2b123)
INSERT INTO b2b_users (email, password_hash, company_name, contact_person, phone, business_type, credit_limit, discount_rate, approval_status, approved_at) VALUES 
('travel@seasideagency.com', '$2b$10$zoOJ4JW5y7Db/Zmhyqpof.mqGab8f.aggKLgG848BaV0d5QeUQdW.', 'Seaside Travel Agency', 'John Smith', '+1-555-0101', 'TRAVEL_AGENCY', 10000.00, 15.00, 'APPROVED', CURRENT_TIMESTAMP),
('reservations@oceanhotel.com', '$2b$10$zoOJ4JW5y7Db/Zmhyqpof.mqGab8f.aggKLgG848BaV0d5QeUQdW.', 'Ocean View Hotel', 'Maria Garcia', '+1-555-0102', 'HOTEL', 5000.00, 10.00, 'APPROVED', CURRENT_TIMESTAMP);

-- Insert sample regular users (password: user123)
INSERT INTO regular_users (email, password_hash, name, phone, nationality, email_verified) VALUES 
('john.doe@email.com', '$2b$10$20Umj/gCWFecQss3JcnwieU6j4MEphd9cuAeipMUZvx8E7ETln5S6', 'John Doe', '+1-555-0201', 'US', 1),
('sarah.wilson@email.com', '$2b$10$20Umj/gCWFecQss3JcnwieU6j4MEphd9cuAeipMUZvx8E7ETln5S6', 'Sarah Wilson', '+1-555-0202', 'CA', 1);

-- Insert sample tour types
INSERT INTO tour_types (name, description, base_price, duration_minutes, max_capacity) VALUES 
('Sunset Tour', 'Beautiful sunset cruise with scenic views', 75.00, 90, 20),
('Morning Adventure', 'Early morning tour with wildlife spotting', 65.00, 120, 15),
('Full Day Excursion', 'Complete day tour with lunch included', 150.00, 480, 25);

-- Insert sample boats
INSERT INTO boats (name, capacity) VALUES 
('Ocean Explorer', 25),
('Sea Breeze', 20),
('Wave Rider', 15);