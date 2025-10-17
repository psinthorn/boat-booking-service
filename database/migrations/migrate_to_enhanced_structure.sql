-- Migration Script: Add Enhanced Tour Structure
-- This migration adds new tables while preserving existing ones

-- First, let's rename the existing table to preserve data
ALTER TABLE tour_types RENAME TO tour_types_old;

-- 1. Create Tour Categories table
CREATE TABLE tour_categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    meta_description TEXT,
    keywords TEXT,
    short_description TEXT,
    long_description TEXT,
    image_url TEXT,
    icon TEXT,
    sort_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    is_featured BOOLEAN DEFAULT false,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 2. Create Tour Items table (enhanced tour products)
CREATE TABLE tour_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    category_id INTEGER NOT NULL,
    
    -- Basic Info
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    
    -- SEO & Marketing
    title TEXT NOT NULL,
    meta_description TEXT,
    keywords TEXT,
    tags TEXT,
    
    -- Content & Descriptions
    short_description TEXT NOT NULL,
    long_description TEXT,
    highlights TEXT,
    
    -- Itinerary & Planning
    itinerary TEXT,
    meeting_point TEXT,
    pickup_locations TEXT,
    
    -- Pricing & Duration
    base_price DECIMAL(10,2) NOT NULL,
    duration_minutes INTEGER NOT NULL,
    activity_duration_minutes INTEGER,
    
    -- Capacity & Requirements
    max_capacity INTEGER NOT NULL,
    min_capacity INTEGER DEFAULT 1,
    age_requirement TEXT,
    fitness_level TEXT DEFAULT 'ANY',
    swimming_ability TEXT DEFAULT 'NONE',
    
    -- Inclusions & Exclusions
    included_items TEXT,
    excluded_items TEXT,
    equipment_provided TEXT,
    what_to_bring TEXT,
    dietary_options TEXT,
    
    -- Policies & Terms
    cancellation_policy TEXT,
    weather_policy TEXT,
    safety_guidelines TEXT,
    restrictions TEXT,
    
    -- Media & Visuals
    featured_image TEXT,
    gallery_images TEXT,
    video_url TEXT,
    virtual_tour_url TEXT,
    
    -- Location & Geography
    departure_location TEXT,
    destination_locations TEXT,
    geographic_area TEXT,
    gps_coordinates TEXT,
    
    -- Seasonality & Availability
    seasonal_availability TEXT,
    best_time_to_visit TEXT,
    weather_dependency BOOLEAN DEFAULT false,
    
    -- Certification & Quality
    certifications TEXT,
    awards TEXT,
    difficulty_rating INTEGER DEFAULT 1,
    
    -- Booking & Operations
    advance_booking_required INTEGER DEFAULT 0,
    instant_confirmation BOOLEAN DEFAULT true,
    group_discount_available BOOLEAN DEFAULT false,
    private_option_available BOOLEAN DEFAULT false,
    
    -- Status & Management
    is_active BOOLEAN DEFAULT true,
    is_featured BOOLEAN DEFAULT false,
    is_bestseller BOOLEAN DEFAULT false,
    is_new BOOLEAN DEFAULT false,
    sort_order INTEGER DEFAULT 0,
    
    -- Analytics & Performance
    view_count INTEGER DEFAULT 0,
    booking_count INTEGER DEFAULT 0,
    average_rating DECIMAL(3,2) DEFAULT 0.0,
    review_count INTEGER DEFAULT 0,
    
    -- Timestamps
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (category_id) REFERENCES tour_categories(id)
);

-- 3. Create new tour_types table (simplified, references tour_items)
CREATE TABLE tour_types (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tour_item_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    base_price DECIMAL(10,2) NOT NULL,
    duration_minutes INTEGER NOT NULL,
    max_capacity INTEGER NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tour_item_id) REFERENCES tour_items(id)
);

-- 4. Create Tour Scheduling Patterns table
CREATE TABLE tour_scheduling_patterns (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tour_item_id INTEGER NOT NULL,
    boat_id INTEGER NOT NULL,
    
    pattern_type TEXT NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    
    departure_time TIME,
    return_time TIME,
    days_of_week TEXT,
    specific_dates TEXT,
    
    start_date DATE NOT NULL,
    end_date DATE,
    
    price_per_person DECIMAL(10,2) NOT NULL,
    available_spots INTEGER NOT NULL,
    price_adjustments TEXT,
    
    generate_days_ahead INTEGER DEFAULT 90,
    stop_booking_hours INTEGER DEFAULT 2,
    
    status TEXT DEFAULT 'ACTIVE',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tour_item_id) REFERENCES tour_items(id),
    FOREIGN KEY (boat_id) REFERENCES boats(id)
);

-- 5. Add new fields to existing tour_schedules table
ALTER TABLE tour_schedules ADD COLUMN tour_item_id INTEGER;
ALTER TABLE tour_schedules ADD COLUMN scheduling_pattern_id INTEGER;
ALTER TABLE tour_schedules ADD COLUMN is_auto_generated BOOLEAN DEFAULT false;
ALTER TABLE tour_schedules ADD COLUMN generation_date DATE;
ALTER TABLE tour_schedules ADD COLUMN special_notes TEXT;

-- 6. Create Tour Reviews table
CREATE TABLE tour_reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tour_item_id INTEGER NOT NULL,
    booking_id INTEGER,
    customer_id INTEGER,
    
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    title TEXT,
    review_text TEXT,
    pros TEXT,
    cons TEXT,
    
    is_verified BOOLEAN DEFAULT false,
    is_featured BOOLEAN DEFAULT false,
    helpful_votes INTEGER DEFAULT 0,
    
    response_text TEXT,
    response_date DATETIME,
    
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tour_item_id) REFERENCES tour_items(id),
    FOREIGN KEY (customer_id) REFERENCES customers(id)
);

-- 7. Create Tour FAQs table
CREATE TABLE tour_faqs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tour_item_id INTEGER,
    category_id INTEGER,
    
    question TEXT NOT NULL,
    answer TEXT NOT NULL,
    sort_order INTEGER DEFAULT 0,
    is_featured BOOLEAN DEFAULT false,
    
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tour_item_id) REFERENCES tour_items(id),
    FOREIGN KEY (category_id) REFERENCES tour_categories(id)
);

-- Add indexes for performance
CREATE INDEX idx_tour_items_category ON tour_items(category_id);
CREATE INDEX idx_tour_items_slug ON tour_items(slug);
CREATE INDEX idx_tour_items_active ON tour_items(is_active);
CREATE INDEX idx_tour_items_featured ON tour_items(is_featured);
CREATE INDEX idx_tour_schedules_item_date ON tour_schedules(tour_item_id, departure_time);
CREATE INDEX idx_tour_reviews_item ON tour_reviews(tour_item_id);
CREATE INDEX idx_tour_reviews_rating ON tour_reviews(rating);