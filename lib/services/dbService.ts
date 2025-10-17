// Database service layer for admin dashboard operations
import Database from 'better-sqlite3';
import path from 'path';

// Initialize database connection
const dbPath = path.join(process.cwd(), 'database', 'boat_booking_dev.db');
const db = new Database(dbPath);

// Enable foreign keys
db.pragma('foreign_keys = ON');

export interface Boat {
  id: number;
  name: string;
  type?: string;
  capacity: number;
  description?: string;
  amenities?: string;
  hourly_rate?: number;
  daily_rate?: number;
  is_active: number;
  maintenance_status: 'OPERATIONAL' | 'MAINTENANCE' | 'OUT_OF_SERVICE';
  created_at: string;
  updated_at: string;
}

export interface Customer {
  id: number;
  line_user_id?: string;
  email?: string;
  name: string;
  phone?: string;
  nationality?: string;
  date_of_birth?: string;
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
  dietary_restrictions?: string;
  medical_conditions?: string;
  created_at: string;
  updated_at: string;
}

export interface TourType {
  id: number;
  name: string;
  description?: string;
  base_price: number;
  duration_minutes: number;
  max_capacity: number;
  is_active: number;
  created_at: string;
  updated_at: string;
}

export interface TourSchedule {
  id: number;
  tour_type_id: number;
  boat_id: number;
  departure_time: string;
  return_time: string;
  available_spots: number;
  price_per_person: number;
  status: 'SCHEDULED' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED';
  created_at: string;
  updated_at: string;
  // Joined fields from relations
  tour_type_name?: string;
  boat_name?: string;
}

export interface Booking {
  id: number;
  customer_id: number;
  tour_schedule_id: number;
  number_of_guests: number;
  total_amount: number;
  booking_status: 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED';
  payment_status: 'PENDING' | 'PAID' | 'REFUNDED' | 'FAILED';
  special_requests?: string;
  created_at: string;
  updated_at: string;
  // Joined fields from relations
  customer_name?: string;
  customer_email?: string;
  tour_type_name?: string;
  boat_name?: string;
  departure_time?: string;
}

export interface AdminStats {
  totalBookings: number;
  totalRevenue: number;
  activeUsers: number;
  fleetUtilization: number;
  recentBookingsChange: string;
  revenueChange: string;
  usersChange: string;
  fleetChange: string;
}

export interface RecurringTourPattern {
  id: number;
  tour_type_id: number;
  boat_id: number;
  name: string;
  departure_time: string; // TIME format (HH:MM:SS)
  return_time: string;
  available_spots: number;
  price_per_person: number;
  days_of_week: string; // Comma-separated: '1,2,3,4,5,6,7'
  start_date: string; // DATE format
  end_date?: string;
  status: 'ACTIVE' | 'INACTIVE' | 'ARCHIVED';
  created_at: string;
  updated_at: string;
  // Joined fields from relations
  tour_type_name?: string;
  boat_name?: string;
}

export interface TourScheduleException {
  id: number;
  recurring_pattern_id: number;
  exception_date: string; // DATE format
  reason: 'WEATHER' | 'MANUAL' | 'MAINTENANCE' | 'HOLIDAY';
  reason_details?: string;
  created_by?: string;
  created_at: string;
  // Joined fields from relations
  pattern_name?: string;
}

export interface GeneratedSchedule {
  date: string;
  tour_type_id: number;
  boat_id: number;
  departure_time: string;
  return_time: string;
  available_spots: number;
  price_per_person: number;
  tour_type_name?: string;
  boat_name?: string;
  has_exception?: boolean;
  exception_reason?: string;
}

// Boat operations
export const boatService = {
  getAll(): Boat[] {
    const stmt = db.prepare('SELECT * FROM boats ORDER BY created_at DESC');
    return stmt.all() as Boat[];
  },

  getActive(): Boat[] {
    const stmt = db.prepare('SELECT * FROM boats WHERE is_active = 1 ORDER BY name');
    return stmt.all() as Boat[];
  },

  getById(id: number): Boat | undefined {
    const stmt = db.prepare('SELECT * FROM boats WHERE id = ?');
    return stmt.get(id) as Boat | undefined;
  },

  create(boat: Omit<Boat, 'id' | 'created_at' | 'updated_at'>): number {
    const stmt = db.prepare(`
      INSERT INTO boats (name, type, capacity, description, amenities, hourly_rate, daily_rate, is_active, maintenance_status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const result = stmt.run(
      boat.name, 
      boat.type || null, 
      boat.capacity, 
      boat.description || null, 
      boat.amenities || null, 
      boat.hourly_rate || null, 
      boat.daily_rate || null, 
      boat.is_active, 
      boat.maintenance_status
    );
    return result.lastInsertRowid as number;
  },

  update(id: number, boat: Partial<Omit<Boat, 'id' | 'created_at' | 'updated_at'>>): boolean {
    const fields = Object.keys(boat).map(key => `${key} = ?`).join(', ');
    const values = Object.values(boat);
    values.push(id as any);

    const stmt = db.prepare(`
      UPDATE boats 
      SET ${fields}, updated_at = CURRENT_TIMESTAMP 
      WHERE id = ?
    `);
    const result = stmt.run(...values);
    return result.changes > 0;
  },

  delete(id: number): boolean {
    const stmt = db.prepare('DELETE FROM boats WHERE id = ?');
    const result = stmt.run(id);
    return result.changes > 0;
  }
};

// Customer operations
export const customerService = {
  getAll(): Customer[] {
    const stmt = db.prepare('SELECT * FROM customers ORDER BY created_at DESC');
    return stmt.all() as Customer[];
  },

  getById(id: number): Customer | undefined {
    const stmt = db.prepare('SELECT * FROM customers WHERE id = ?');
    return stmt.get(id) as Customer | undefined;
  },

  create(customer: Omit<Customer, 'id' | 'created_at' | 'updated_at'>): number {
    const stmt = db.prepare(`
      INSERT INTO customers (
        line_user_id, email, name, phone, nationality, date_of_birth,
        emergency_contact_name, emergency_contact_phone, dietary_restrictions, medical_conditions
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const result = stmt.run(
      customer.line_user_id, customer.email, customer.name, customer.phone,
      customer.nationality, customer.date_of_birth, customer.emergency_contact_name,
      customer.emergency_contact_phone, customer.dietary_restrictions, customer.medical_conditions
    );
    return result.lastInsertRowid as number;
  },

  update(id: number, customer: Partial<Omit<Customer, 'id' | 'created_at' | 'updated_at'>>): boolean {
    const fields = Object.keys(customer).map(key => `${key} = ?`).join(', ');
    const values = Object.values(customer);
    values.push(id as any);

    const stmt = db.prepare(`
      UPDATE customers 
      SET ${fields}, updated_at = CURRENT_TIMESTAMP 
      WHERE id = ?
    `);
    const result = stmt.run(...values);
    return result.changes > 0;
  },

  delete(id: number): boolean {
    const stmt = db.prepare('DELETE FROM customers WHERE id = ?');
    const result = stmt.run(id);
    return result.changes > 0;
  },

  getByEmail(email: string): Customer | undefined {
    const stmt = db.prepare('SELECT * FROM customers WHERE email = ?');
    return stmt.get(email) as Customer | undefined;
  }
};

// Tour Type operations
export const tourTypeService = {
  getAll(): TourType[] {
    const stmt = db.prepare('SELECT * FROM tour_types ORDER BY name');
    return stmt.all() as TourType[];
  },

  getActive(): TourType[] {
    const stmt = db.prepare('SELECT * FROM tour_types WHERE is_active = 1 ORDER BY name');
    return stmt.all() as TourType[];
  },

  getById(id: number): TourType | undefined {
    const stmt = db.prepare('SELECT * FROM tour_types WHERE id = ?');
    return stmt.get(id) as TourType | undefined;
  },

  create(tourType: Omit<TourType, 'id' | 'created_at' | 'updated_at'>): number {
    const stmt = db.prepare(`
      INSERT INTO tour_types (name, description, base_price, duration_minutes, max_capacity, is_active)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    const result = stmt.run(
      tourType.name, tourType.description, tourType.base_price,
      tourType.duration_minutes, tourType.max_capacity, tourType.is_active
    );
    return result.lastInsertRowid as number;
  },

  update(id: number, tourType: Partial<Omit<TourType, 'id' | 'created_at' | 'updated_at'>>): boolean {
    const fields = Object.keys(tourType).map(key => `${key} = ?`).join(', ');
    const values = Object.values(tourType);
    values.push(id as any);

    const stmt = db.prepare(`
      UPDATE tour_types 
      SET ${fields}, updated_at = CURRENT_TIMESTAMP 
      WHERE id = ?
    `);
    const result = stmt.run(...values);
    return result.changes > 0;
  },

  delete(id: number): boolean {
    const stmt = db.prepare('DELETE FROM tour_types WHERE id = ?');
    const result = stmt.run(id);
    return result.changes > 0;
  }
};

// Tour Schedule operations
export const tourScheduleService = {
  getAll(): TourSchedule[] {
    const stmt = db.prepare(`
      SELECT 
        ts.*,
        tt.name as tour_type_name,
        b.name as boat_name
      FROM tour_schedules ts
      JOIN tour_types tt ON ts.tour_type_id = tt.id
      JOIN boats b ON ts.boat_id = b.id
      ORDER BY ts.departure_time DESC
    `);
    return stmt.all() as TourSchedule[];
  },

  getActive(): TourSchedule[] {
    const stmt = db.prepare(`
      SELECT 
        ts.*,
        tt.name as tour_type_name,
        b.name as boat_name
      FROM tour_schedules ts
      JOIN tour_types tt ON ts.tour_type_id = tt.id
      JOIN boats b ON ts.boat_id = b.id
      WHERE ts.status = 'SCHEDULED' AND datetime(ts.departure_time) >= datetime('now')
      ORDER BY ts.departure_time
    `);
    return stmt.all() as TourSchedule[];
  },

  getById(id: number): TourSchedule | undefined {
    const stmt = db.prepare(`
      SELECT 
        ts.*,
        tt.name as tour_type_name,
        b.name as boat_name
      FROM tour_schedules ts
      JOIN tour_types tt ON ts.tour_type_id = tt.id
      JOIN boats b ON ts.boat_id = b.id
      WHERE ts.id = ?
    `);
    return stmt.get(id) as TourSchedule | undefined;
  },

  create(schedule: Omit<TourSchedule, 'id' | 'created_at' | 'updated_at' | 'tour_type_name' | 'boat_name'>): number {
    const stmt = db.prepare(`
      INSERT INTO tour_schedules (
        tour_type_id, boat_id, departure_time, return_time,
        available_spots, price_per_person, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    const result = stmt.run(
      schedule.tour_type_id, schedule.boat_id, schedule.departure_time,
      schedule.return_time, schedule.available_spots, schedule.price_per_person, schedule.status
    );
    return result.lastInsertRowid as number;
  },

  update(id: number, schedule: Partial<Omit<TourSchedule, 'id' | 'created_at' | 'updated_at' | 'tour_type_name' | 'boat_name'>>): boolean {
    const fields = Object.keys(schedule).map(key => `${key} = ?`).join(', ');
    const values = Object.values(schedule);
    values.push(id as any);

    const stmt = db.prepare(`
      UPDATE tour_schedules 
      SET ${fields}, updated_at = CURRENT_TIMESTAMP 
      WHERE id = ?
    `);
    const result = stmt.run(...values);
    return result.changes > 0;
  },

  delete(id: number): boolean {
    const stmt = db.prepare('DELETE FROM tour_schedules WHERE id = ?');
    const result = stmt.run(id);
    return result.changes > 0;
  },

  getByDate(date: string): TourSchedule[] {
    const stmt = db.prepare(`
      SELECT 
        ts.*,
        tt.name as tour_type_name,
        b.name as boat_name
      FROM tour_schedules ts
      JOIN tour_types tt ON ts.tour_type_id = tt.id
      JOIN boats b ON ts.boat_id = b.id
      WHERE date(ts.departure_time) = ?
      ORDER BY ts.departure_time
    `);
    return stmt.all(date) as TourSchedule[];
  },

  getByDateRange(startDate: string, endDate: string): TourSchedule[] {
    const stmt = db.prepare(`
      SELECT 
        ts.*,
        tt.name as tour_type_name,
        b.name as boat_name
      FROM tour_schedules ts
      JOIN tour_types tt ON ts.tour_type_id = tt.id
      JOIN boats b ON ts.boat_id = b.id
      WHERE date(ts.departure_time) BETWEEN ? AND ?
      ORDER BY ts.departure_time
    `);
    return stmt.all(startDate, endDate) as TourSchedule[];
  },

  getByBoat(boatId: number): TourSchedule[] {
    const stmt = db.prepare(`
      SELECT 
        ts.*,
        tt.name as tour_type_name,
        b.name as boat_name
      FROM tour_schedules ts
      JOIN tour_types tt ON ts.tour_type_id = tt.id
      JOIN boats b ON ts.boat_id = b.id
      WHERE ts.boat_id = ?
      ORDER BY ts.departure_time
    `);
    return stmt.all(boatId) as TourSchedule[];
  },

  getByTourType(tourTypeId: number): TourSchedule[] {
    const stmt = db.prepare(`
      SELECT 
        ts.*,
        tt.name as tour_type_name,
        b.name as boat_name
      FROM tour_schedules ts
      JOIN tour_types tt ON ts.tour_type_id = tt.id
      JOIN boats b ON ts.boat_id = b.id
      WHERE ts.tour_type_id = ?
      ORDER BY ts.departure_time
    `);
    return stmt.all(tourTypeId) as TourSchedule[];
  }
};

// Booking operations
export const bookingService = {
  getAll(): Booking[] {
    const stmt = db.prepare(`
      SELECT 
        b.*,
        c.name as customer_name,
        c.email as customer_email,
        tt.name as tour_type_name,
        bo.name as boat_name,
        ts.departure_time
      FROM bookings b
      JOIN customers c ON b.customer_id = c.id
      JOIN tour_schedules ts ON b.tour_schedule_id = ts.id
      JOIN tour_types tt ON ts.tour_type_id = tt.id
      JOIN boats bo ON ts.boat_id = bo.id
      ORDER BY b.created_at DESC
    `);
    return stmt.all() as Booking[];
  },

  getRecent(limit: number = 10): Booking[] {
    const stmt = db.prepare(`
      SELECT 
        b.*,
        c.name as customer_name,
        c.email as customer_email,
        tt.name as tour_type_name,
        bo.name as boat_name,
        ts.departure_time
      FROM bookings b
      JOIN customers c ON b.customer_id = c.id
      JOIN tour_schedules ts ON b.tour_schedule_id = ts.id
      JOIN tour_types tt ON ts.tour_type_id = tt.id
      JOIN boats bo ON ts.boat_id = bo.id
      ORDER BY b.created_at DESC
      LIMIT ?
    `);
    return stmt.all(limit) as Booking[];
  },

  getById(id: number): Booking | undefined {
    const stmt = db.prepare(`
      SELECT 
        b.*,
        c.name as customer_name,
        c.email as customer_email,
        tt.name as tour_type_name,
        bo.name as boat_name,
        ts.departure_time
      FROM bookings b
      JOIN customers c ON b.customer_id = c.id
      JOIN tour_schedules ts ON b.tour_schedule_id = ts.id
      JOIN tour_types tt ON ts.tour_type_id = tt.id
      JOIN boats bo ON ts.boat_id = bo.id
      WHERE b.id = ?
    `);
    return stmt.get(id) as Booking | undefined;
  },

  create(booking: Omit<Booking, 'id' | 'created_at' | 'updated_at' | 'customer_name' | 'customer_email' | 'tour_type_name' | 'boat_name' | 'departure_time'>): number {
    const stmt = db.prepare(`
      INSERT INTO bookings (
        customer_id, tour_schedule_id, number_of_guests,
        total_amount, booking_status, payment_status, special_requests
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    const result = stmt.run(
      booking.customer_id, booking.tour_schedule_id,
      booking.number_of_guests, booking.total_amount, booking.booking_status,
      booking.payment_status, booking.special_requests
    );
    return result.lastInsertRowid as number;
  },

  update(id: number, booking: Partial<Omit<Booking, 'id' | 'created_at' | 'updated_at' | 'customer_name' | 'customer_email' | 'tour_type_name' | 'boat_name' | 'departure_time'>>): boolean {
    const fields = Object.keys(booking).map(key => `${key} = ?`).join(', ');
    const values = Object.values(booking);
    values.push(id as any);

    const stmt = db.prepare(`
      UPDATE bookings 
      SET ${fields}, updated_at = CURRENT_TIMESTAMP 
      WHERE id = ?
    `);
    const result = stmt.run(...values);
    return result.changes > 0;
  },

  delete(id: number): boolean {
    const stmt = db.prepare('DELETE FROM bookings WHERE id = ?');
    const result = stmt.run(id);
    return result.changes > 0;
  },

  getByCustomer(customerId: number): Booking[] {
    const stmt = db.prepare(`
      SELECT 
        b.*,
        c.name as customer_name,
        c.email as customer_email,
        tt.name as tour_type_name,
        bo.name as boat_name,
        ts.departure_time
      FROM bookings b
      JOIN customers c ON b.customer_id = c.id
      JOIN tour_schedules ts ON b.tour_schedule_id = ts.id
      JOIN tour_types tt ON ts.tour_type_id = tt.id
      JOIN boats bo ON ts.boat_id = bo.id
      WHERE b.customer_id = ?
      ORDER BY b.created_at DESC
    `);
    return stmt.all(customerId) as Booking[];
  }
};

// Analytics and Stats
export const analyticsService = {
  getAdminStats(): AdminStats {
    // Total bookings
    const totalBookingsStmt = db.prepare('SELECT COUNT(*) as count FROM bookings');
    const totalBookings = (totalBookingsStmt.get() as { count: number }).count;

    // Total revenue (only paid bookings)
    const revenueStmt = db.prepare('SELECT COALESCE(SUM(total_amount), 0) as revenue FROM bookings WHERE payment_status = \'PAID\'');
    const totalRevenue = (revenueStmt.get() as { revenue: number }).revenue;

    // Active customers (customers with bookings in last 30 days)
    const activeUsersStmt = db.prepare(`
      SELECT COUNT(DISTINCT customer_id) as count 
      FROM bookings 
      WHERE created_at >= date('now', '-30 days')
    `);
    const activeUsers = (activeUsersStmt.get() as { count: number }).count;

    // Fleet utilization (percentage of boats with active schedules)
    const totalBoatsStmt = db.prepare('SELECT COUNT(*) as count FROM boats WHERE is_active = 1');
    const totalBoats = (totalBoatsStmt.get() as { count: number }).count;
    
    const activeBoatsStmt = db.prepare(`
      SELECT COUNT(DISTINCT boat_id) as count 
      FROM tour_schedules 
      WHERE status = 'SCHEDULED' AND datetime(departure_time) >= datetime('now')
    `);
    const activeBoats = (activeBoatsStmt.get() as { count: number }).count;
    const fleetUtilization = totalBoats > 0 ? Math.round((activeBoats / totalBoats) * 100) : 0;

    return {
      totalBookings,
      totalRevenue,
      activeUsers,
      fleetUtilization,
      recentBookingsChange: '+12%', // Mock for now - could calculate from historical data
      revenueChange: '+8%',
      usersChange: '+23%',
      fleetChange: '+5%'
    };
  },

  getBookingsByStatus(): { status: string; count: number }[] {
    const stmt = db.prepare(`
      SELECT booking_status as status, COUNT(*) as count 
      FROM bookings 
      GROUP BY booking_status
      ORDER BY count DESC
    `);
    return stmt.all() as { status: string; count: number }[];
  },

  getRevenueByMonth(): { month: string; revenue: number }[] {
    const stmt = db.prepare(`
      SELECT 
        strftime('%Y-%m', created_at) as month,
        SUM(total_amount) as revenue
      FROM bookings 
      WHERE payment_status = 'PAID'
      GROUP BY strftime('%Y-%m', created_at)
      ORDER BY month DESC
      LIMIT 12
    `);
    return stmt.all() as { month: string; revenue: number }[];
  }
};

// Recurring Tour Pattern operations
export const recurringTourPatternService = {
  getAll(): RecurringTourPattern[] {
    const stmt = db.prepare(`
      SELECT rtp.*, tt.name as tour_type_name, b.name as boat_name
      FROM recurring_tour_patterns rtp
      LEFT JOIN tour_types tt ON rtp.tour_type_id = tt.id
      LEFT JOIN boats b ON rtp.boat_id = b.id
      ORDER BY rtp.created_at DESC
    `);
    return stmt.all() as RecurringTourPattern[];
  },

  getActive(): RecurringTourPattern[] {
    const stmt = db.prepare(`
      SELECT rtp.*, tt.name as tour_type_name, b.name as boat_name
      FROM recurring_tour_patterns rtp
      LEFT JOIN tour_types tt ON rtp.tour_type_id = tt.id
      LEFT JOIN boats b ON rtp.boat_id = b.id
      WHERE rtp.status = 'ACTIVE'
      ORDER BY rtp.departure_time
    `);
    return stmt.all() as RecurringTourPattern[];
  },

  getById(id: number): RecurringTourPattern | undefined {
    const stmt = db.prepare(`
      SELECT rtp.*, tt.name as tour_type_name, b.name as boat_name
      FROM recurring_tour_patterns rtp
      LEFT JOIN tour_types tt ON rtp.tour_type_id = tt.id
      LEFT JOIN boats b ON rtp.boat_id = b.id
      WHERE rtp.id = ?
    `);
    return stmt.get(id) as RecurringTourPattern | undefined;
  },

  create(pattern: Omit<RecurringTourPattern, 'id' | 'created_at' | 'updated_at' | 'tour_type_name' | 'boat_name'>): number {
    const stmt = db.prepare(`
      INSERT INTO recurring_tour_patterns (
        tour_type_id, boat_id, name, departure_time, return_time,
        available_spots, price_per_person, days_of_week, start_date, end_date, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const result = stmt.run(
      pattern.tour_type_id, pattern.boat_id, pattern.name,
      pattern.departure_time, pattern.return_time, pattern.available_spots,
      pattern.price_per_person, pattern.days_of_week, pattern.start_date,
      pattern.end_date || null, pattern.status
    );
    return result.lastInsertRowid as number;
  },

  update(id: number, pattern: Partial<Omit<RecurringTourPattern, 'id' | 'created_at' | 'updated_at' | 'tour_type_name' | 'boat_name'>>): boolean {
    const fields = Object.keys(pattern).map(key => `${key} = ?`).join(', ');
    const values = Object.values(pattern);
    values.push(id as any);

    const stmt = db.prepare(`
      UPDATE recurring_tour_patterns 
      SET ${fields}, updated_at = CURRENT_TIMESTAMP 
      WHERE id = ?
    `);
    const result = stmt.run(...values);
    return result.changes > 0;
  },

  delete(id: number): boolean {
    const stmt = db.prepare('DELETE FROM recurring_tour_patterns WHERE id = ?');
    const result = stmt.run(id);
    return result.changes > 0;
  },

  generateSchedulesForDateRange(startDate: string, endDate: string): GeneratedSchedule[] {
    const patterns = this.getActive();
    const exceptions = tourScheduleExceptionService.getExceptionsInDateRange(startDate, endDate);
    const schedules: GeneratedSchedule[] = [];

    patterns.forEach(pattern => {
      const daysOfWeek = pattern.days_of_week.split(',').map(d => parseInt(d));
      let currentDate = new Date(startDate);
      const endDateObj = new Date(endDate);

      while (currentDate <= endDateObj) {
        const dayOfWeek = currentDate.getDay() === 0 ? 7 : currentDate.getDay(); // Convert Sunday from 0 to 7
        
        if (daysOfWeek.includes(dayOfWeek)) {
          const dateStr = currentDate.toISOString().split('T')[0];
          
          // Check if this date has an exception
          const exception = exceptions.find(ex => 
            ex.recurring_pattern_id === pattern.id && ex.exception_date === dateStr
          );

          const schedule: GeneratedSchedule = {
            date: dateStr,
            tour_type_id: pattern.tour_type_id,
            boat_id: pattern.boat_id,
            departure_time: `${dateStr}T${pattern.departure_time}`,
            return_time: `${dateStr}T${pattern.return_time}`,
            available_spots: pattern.available_spots,
            price_per_person: pattern.price_per_person,
            tour_type_name: pattern.tour_type_name,
            boat_name: pattern.boat_name,
            has_exception: !!exception,
            exception_reason: exception?.reason
          };

          schedules.push(schedule);
        }

        currentDate.setDate(currentDate.getDate() + 1);
      }
    });

    return schedules.sort((a, b) => a.departure_time.localeCompare(b.departure_time));
  }
};

// Tour Schedule Exception operations
export const tourScheduleExceptionService = {
  getAll(): TourScheduleException[] {
    const stmt = db.prepare(`
      SELECT tse.*, rtp.name as pattern_name
      FROM tour_schedule_exceptions tse
      LEFT JOIN recurring_tour_patterns rtp ON tse.recurring_pattern_id = rtp.id
      ORDER BY tse.exception_date DESC
    `);
    return stmt.all() as TourScheduleException[];
  },

  getByPatternId(patternId: number): TourScheduleException[] {
    const stmt = db.prepare(`
      SELECT tse.*, rtp.name as pattern_name
      FROM tour_schedule_exceptions tse
      LEFT JOIN recurring_tour_patterns rtp ON tse.recurring_pattern_id = rtp.id
      WHERE tse.recurring_pattern_id = ?
      ORDER BY tse.exception_date DESC
    `);
    return stmt.all(patternId) as TourScheduleException[];
  },

  getExceptionsInDateRange(startDate: string, endDate: string): TourScheduleException[] {
    const stmt = db.prepare(`
      SELECT tse.*, rtp.name as pattern_name
      FROM tour_schedule_exceptions tse
      LEFT JOIN recurring_tour_patterns rtp ON tse.recurring_pattern_id = rtp.id
      WHERE tse.exception_date BETWEEN ? AND ?
      ORDER BY tse.exception_date
    `);
    return stmt.all(startDate, endDate) as TourScheduleException[];
  },

  create(exception: Omit<TourScheduleException, 'id' | 'created_at' | 'pattern_name'>): number {
    const stmt = db.prepare(`
      INSERT INTO tour_schedule_exceptions (
        recurring_pattern_id, exception_date, reason, reason_details, created_by
      ) VALUES (?, ?, ?, ?, ?)
    `);
    const result = stmt.run(
      exception.recurring_pattern_id, exception.exception_date,
      exception.reason, exception.reason_details || null, exception.created_by || null
    );
    return result.lastInsertRowid as number;
  },

  createMultiple(exceptions: Omit<TourScheduleException, 'id' | 'created_at' | 'pattern_name'>[]): number[] {
    const ids: number[] = [];
    const insertStmt = db.prepare(`
      INSERT OR IGNORE INTO tour_schedule_exceptions (
        recurring_pattern_id, exception_date, reason, reason_details, created_by
      ) VALUES (?, ?, ?, ?, ?)
    `);

    const transaction = db.transaction(() => {
      exceptions.forEach(exception => {
        const result = insertStmt.run(
          exception.recurring_pattern_id, exception.exception_date,
          exception.reason, exception.reason_details || null, exception.created_by || null
        );
        if (result.changes > 0) {
          ids.push(result.lastInsertRowid as number);
        }
      });
    });

    transaction();
    return ids;
  },

  delete(id: number): boolean {
    const stmt = db.prepare('DELETE FROM tour_schedule_exceptions WHERE id = ?');
    const result = stmt.run(id);
    return result.changes > 0;
  },

  deleteByDate(patternId: number, date: string): boolean {
    const stmt = db.prepare('DELETE FROM tour_schedule_exceptions WHERE recurring_pattern_id = ? AND exception_date = ?');
    const result = stmt.run(patternId, date);
    return result.changes > 0;
  }
};

// Export default service object
export const dbService = {
  boats: boatService,
  customers: customerService,
  tourTypes: tourTypeService,
  tourSchedules: tourScheduleService,
  bookings: bookingService,
  analytics: analyticsService,
  recurringTourPatterns: recurringTourPatternService,
  tourScheduleExceptions: tourScheduleExceptionService
};

export default dbService;