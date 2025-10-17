-- Enhanced Tour Management Database Schema
-- Redesigned with proper SEO, content management, and hierarchical structure

-- 1. Tour Categories (SEO-optimized categories)
CREATE TABLE tour_categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,                    -- "Adventure Tours", "Luxury Experiences"
    slug TEXT NOT NULL UNIQUE,             -- "adventure-tours", "luxury-experiences"  
    title TEXT NOT NULL,                   -- SEO title "Best Adventure Tours in Phuket"
    meta_description TEXT,                 -- SEO description (150-160 chars)
    keywords TEXT,                         -- SEO keywords (comma-separated)
    short_description TEXT,                -- Brief category description (1-2 sentences)
    long_description TEXT,                 -- Detailed category description
    image_url TEXT,                        -- Category hero image
    icon TEXT,                            -- Category icon/emoji
    sort_order INTEGER DEFAULT 0,         -- Display order
    is_active BOOLEAN DEFAULT true,
    is_featured BOOLEAN DEFAULT false,     -- Featured on homepage
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 2. Tour Items (Comprehensive tour products with full content)
CREATE TABLE tour_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    category_id INTEGER NOT NULL,         -- FK to tour_categories
    
    -- Basic Info
    name TEXT NOT NULL,                   -- "Coral Reef Snorkeling Adventure"
    slug TEXT NOT NULL UNIQUE,            -- "coral-reef-snorkeling-adventure"
    
    -- SEO & Marketing
    title TEXT NOT NULL,                  -- SEO title "Ultimate Coral Reef Snorkeling | Phuket Tours"
    meta_description TEXT,                -- SEO description
    keywords TEXT,                        -- SEO keywords (comma-separated)
    tags TEXT,                           -- Content tags for filtering/search
    
    -- Content & Descriptions
    short_description TEXT NOT NULL,      -- Brief description (50-100 words)
    long_description TEXT,                -- Detailed description (marketing copy)
    highlights TEXT,                      -- Key highlights (JSON array or text)
    
    -- Itinerary & Planning
    itinerary TEXT,                       -- Detailed itinerary (JSON or structured text)
    meeting_point TEXT,                   -- Where guests meet
    pickup_locations TEXT,                -- Available pickup points (JSON)
    
    -- Pricing & Duration
    base_price DECIMAL(10,2) NOT NULL,    -- Starting price
    duration_minutes INTEGER NOT NULL,    -- Total duration
    activity_duration_minutes INTEGER,    -- Actual activity time (vs travel time)
    
    -- Capacity & Requirements
    max_capacity INTEGER NOT NULL,        -- Max guests
    min_capacity INTEGER DEFAULT 1,       -- Min guests required
    age_requirement TEXT,                 -- "18+", "All ages", "12-65"
    fitness_level TEXT DEFAULT 'ANY',     -- ANY|BASIC|MODERATE|GOOD|EXCELLENT
    swimming_ability TEXT DEFAULT 'NONE', -- NONE|BASIC|INTERMEDIATE|ADVANCED
    
    -- Inclusions & Exclusions
    included_items TEXT,                  -- What's included (JSON array)
    excluded_items TEXT,                  -- What's not included (JSON array)
    equipment_provided TEXT,              -- Equipment provided (JSON array)
    what_to_bring TEXT,                   -- What guests should bring (JSON array)
    dietary_options TEXT,                 -- Available dietary accommodations
    
    -- Policies & Terms
    cancellation_policy TEXT,            -- Cancellation terms
    weather_policy TEXT,                 -- Bad weather policy
    safety_guidelines TEXT,              -- Safety requirements and guidelines
    restrictions TEXT,                   -- Medical/physical restrictions
    
    -- Media & Visuals
    featured_image TEXT,                 -- Main tour image URL
    gallery_images TEXT,                 -- JSON array of image URLs
    video_url TEXT,                      -- Tour video URL
    virtual_tour_url TEXT,               -- 360° virtual tour link
    
    -- Location & Geography
    departure_location TEXT,             -- Primary departure point
    destination_locations TEXT,          -- Destinations visited (JSON array)
    geographic_area TEXT,                -- General area "Phi Phi Islands", "Similan"
    gps_coordinates TEXT,                -- GPS coords (JSON: lat, lng)
    
    -- Seasonality & Availability
    seasonal_availability TEXT,          -- When available (JSON: months/seasons)
    best_time_to_visit TEXT,            -- Recommended timing
    weather_dependency BOOLEAN DEFAULT false, -- Weather dependent?
    
    -- Certification & Quality
    certifications TEXT,                 -- Safety certifications (JSON array)
    awards TEXT,                         -- Awards received (JSON array)
    difficulty_rating INTEGER DEFAULT 1, -- 1-5 difficulty scale
    
    -- Booking & Operations
    advance_booking_required INTEGER DEFAULT 0, -- Hours advance booking needed
    instant_confirmation BOOLEAN DEFAULT true,   -- Instant booking available?
    group_discount_available BOOLEAN DEFAULT false, -- Group discounts?
    private_option_available BOOLEAN DEFAULT false, -- Private tour option?
    
    -- Status & Management
    is_active BOOLEAN DEFAULT true,
    is_featured BOOLEAN DEFAULT false,    -- Featured on homepage
    is_bestseller BOOLEAN DEFAULT false,  -- Bestseller badge
    is_new BOOLEAN DEFAULT false,         -- New tour badge
    sort_order INTEGER DEFAULT 0,        -- Display order within category
    
    -- Analytics & Performance
    view_count INTEGER DEFAULT 0,        -- Page views
    booking_count INTEGER DEFAULT 0,     -- Total bookings
    average_rating DECIMAL(3,2) DEFAULT 0.0, -- Average customer rating
    review_count INTEGER DEFAULT 0,      -- Number of reviews
    
    -- Timestamps
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (category_id) REFERENCES tour_categories(id)
);

-- 3. Tour Scheduling Patterns (How tours are offered)
CREATE TABLE tour_scheduling_patterns (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tour_item_id INTEGER NOT NULL,        -- FK to tour_items
    boat_id INTEGER NOT NULL,             -- FK to boats
    
    -- Pattern Info
    pattern_type TEXT NOT NULL,           -- 'DAILY', 'WEEKLY', 'MONTHLY', 'SEASONAL', 'ONE_TIME'
    name TEXT NOT NULL,                   -- "Daily Morning Snorkeling", "Full Moon Parties"
    description TEXT,                     -- Pattern description
    
    -- Time Scheduling
    departure_time TIME,                  -- For recurring patterns
    return_time TIME,                     -- For recurring patterns
    days_of_week TEXT,                    -- '1,2,3,4,5' (Mon-Fri), '6,7' (weekends), NULL for monthly
    specific_dates TEXT,                  -- JSON array for specific dates (full moon, etc.)
    
    -- Date Range
    start_date DATE NOT NULL,             -- When pattern starts
    end_date DATE,                        -- When pattern ends (NULL = indefinite)
    
    -- Pricing & Capacity
    price_per_person DECIMAL(10,2) NOT NULL,
    available_spots INTEGER NOT NULL,
    price_adjustments TEXT,               -- JSON for seasonal/peak pricing
    
    -- Generation Rules
    generate_days_ahead INTEGER DEFAULT 90, -- How far ahead to generate schedules
    stop_booking_hours INTEGER DEFAULT 2,   -- Stop bookings X hours before
    
    status TEXT DEFAULT 'ACTIVE',         -- ACTIVE|INACTIVE|ARCHIVED
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tour_item_id) REFERENCES tour_items(id),
    FOREIGN KEY (boat_id) REFERENCES boats(id)
);

-- 4. Generated Tour Schedules (Actual bookable instances)
CREATE TABLE tour_schedules (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    scheduling_pattern_id INTEGER,        -- FK to tour_scheduling_patterns (NULL for manual)
    tour_item_id INTEGER NOT NULL,       -- FK to tour_items
    boat_id INTEGER NOT NULL,            -- FK to boats
    
    departure_datetime DATETIME NOT NULL, -- Full departure date/time
    return_datetime DATETIME NOT NULL,    -- Full return date/time
    
    price_per_person DECIMAL(10,2) NOT NULL, -- Final price (may differ from base)
    available_spots INTEGER NOT NULL,     -- Current availability
    total_spots INTEGER NOT NULL,         -- Original capacity
    
    status TEXT DEFAULT 'SCHEDULED',      -- SCHEDULED|CONFIRMED|CANCELLED|COMPLETED
    cancellation_reason TEXT,            -- If cancelled
    special_notes TEXT,                  -- Special notes for this schedule
    
    -- Auto-generation tracking
    is_auto_generated BOOLEAN DEFAULT false, -- Generated from pattern?
    generation_date DATE,                 -- When auto-generated
    
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (scheduling_pattern_id) REFERENCES tour_scheduling_patterns(id),
    FOREIGN KEY (tour_item_id) REFERENCES tour_items(id),
    FOREIGN KEY (boat_id) REFERENCES boats(id)
);

-- 5. Tour Reviews & Ratings
CREATE TABLE tour_reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tour_item_id INTEGER NOT NULL,       -- FK to tour_items
    booking_id INTEGER,                  -- FK to bookings (if from actual customer)
    customer_id INTEGER,                 -- FK to customers
    
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    title TEXT,                          -- Review title
    review_text TEXT,                    -- Review content
    pros TEXT,                           -- What they liked
    cons TEXT,                           -- What could be improved
    
    -- Review metadata
    is_verified BOOLEAN DEFAULT false,    -- Verified purchase?
    is_featured BOOLEAN DEFAULT false,    -- Featured review?
    helpful_votes INTEGER DEFAULT 0,     -- How many found helpful
    
    -- Response
    response_text TEXT,                  -- Business response
    response_date DATETIME,              -- When responded
    
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tour_item_id) REFERENCES tour_items(id),
    FOREIGN KEY (customer_id) REFERENCES customers(id)
);

-- 6. Tour FAQs
CREATE TABLE tour_faqs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tour_item_id INTEGER,               -- FK to tour_items (NULL for general FAQs)
    category_id INTEGER,                -- FK to tour_categories (NULL for tour-specific)
    
    question TEXT NOT NULL,
    answer TEXT NOT NULL,
    sort_order INTEGER DEFAULT 0,
    is_featured BOOLEAN DEFAULT false,  -- Show prominently
    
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
CREATE INDEX idx_tour_schedules_item_date ON tour_schedules(tour_item_id, departure_datetime);
CREATE INDEX idx_tour_schedules_date ON tour_schedules(departure_datetime);
CREATE INDEX idx_tour_reviews_item ON tour_reviews(tour_item_id);
CREATE INDEX idx_tour_reviews_rating ON tour_reviews(rating);