-- Data Migration Script: Populate Enhanced Tour Structure
-- Migrate existing tour_types data to the new enhanced structure

-- 1. First, let's create tour categories based on existing tour types
INSERT INTO tour_categories (name, slug, title, meta_description, keywords, short_description, long_description, icon, sort_order, is_featured) VALUES
('Adventure Tours', 'adventure-tours', 'Best Adventure Tours in Phuket | Water Sports & Exploration', 'Discover thrilling water adventures in Phuket. Snorkeling, diving, and island hopping tours with professional guides and top-quality equipment.', 'adventure tours, snorkeling, diving, water sports, island hopping, phuket', 'Thrilling water adventures and exploration tours for the adventurous spirit.', 'Our adventure tours combine excitement with safety, offering unforgettable experiences in Phuket''s crystal-clear waters. From coral reef snorkeling to deep-sea fishing, every tour is designed to create lasting memories while ensuring your safety and comfort.', '🏄‍♂️', 1, true),

('Luxury Experiences', 'luxury-experiences', 'Luxury Boat Tours Phuket | Premium Sunset Cruises', 'Indulge in luxury with our premium boat tours. Sunset cruises, private charters, and VIP experiences with gourmet dining and exceptional service.', 'luxury tours, sunset cruise, private charter, premium, VIP, phuket', 'Premium experiences with exceptional service and luxury amenities.', 'Elevate your Phuket experience with our luxury tour collection. Each tour features premium amenities, gourmet cuisine, and personalized service to create an unforgettable journey on the Andaman Sea.', '🥂', 2, true),

('Party & Celebration', 'party-celebration', 'Party Boat Tours Phuket | Celebrations on Water', 'Celebrate in style with our party boat tours. Full moon parties, birthday celebrations, and group events with music, dancing, and open bar.', 'party boat, full moon party, celebration, birthday, group events, phuket', 'Unforgettable celebrations and party experiences on the water.', 'Turn any occasion into an extraordinary celebration with our party boat experiences. From full moon parties to private celebrations, we provide the perfect setting for memorable moments with friends and loved ones.', '🎉', 3, true);

-- 2. Migrate existing tour_types to tour_items with enhanced content
INSERT INTO tour_items (
    category_id, name, slug, title, meta_description, keywords, tags,
    short_description, long_description, highlights, base_price, duration_minutes, max_capacity,
    age_requirement, fitness_level, swimming_ability, is_active, is_featured,
    cancellation_policy, weather_policy, safety_guidelines, featured_image,
    included_items, excluded_items, equipment_provided, what_to_bring,
    meeting_point, departure_location, advance_booking_required, instant_confirmation
)
SELECT 
    CASE 
        WHEN name LIKE '%Snorkel%' OR name LIKE '%Fish%' OR name LIKE '%Island%' THEN 1  -- Adventure Tours
        WHEN name LIKE '%Sunset%' OR name LIKE '%Cruise%' THEN 2  -- Luxury Experiences
        WHEN name LIKE '%Party%' OR name LIKE '%Fullmoon%' THEN 3  -- Party & Celebration
        ELSE 1  -- Default to Adventure Tours
    END as category_id,
    name,
    LOWER(REPLACE(REPLACE(name, ' ', '-'), '&', 'and')) as slug,
    name || ' | Premium Phuket Boat Tour' as title,
    'Experience the ultimate ' || LOWER(name) || ' in Phuket with professional guides, top-quality equipment, and exceptional service.' as meta_description,
    LOWER(REPLACE(name, ' ', ', ')) || ', phuket boat tour, water activities' as keywords,
    LOWER(REPLACE(name, ' ', ',')) || ',boat tour,phuket,water activity' as tags,
    description as short_description,
    'Join us for an unforgettable ' || LOWER(name) || ' experience in the beautiful waters around Phuket. Our professional crew and top-quality equipment ensure your safety and comfort while you create lasting memories in this tropical paradise.' as long_description,
    '["Professional equipment and guides", "Safety briefing included", "Small group experience", "Refreshments provided", "Hotel transfers available", "Insurance coverage"]' as highlights,
    base_price,
    duration_minutes,
    max_capacity,
    CASE 
        WHEN name LIKE '%Party%' THEN '21+'
        WHEN name LIKE '%Snorkel%' OR name LIKE '%Fish%' THEN '12+'
        ELSE 'All ages'
    END as age_requirement,
    CASE 
        WHEN name LIKE '%Fish%' THEN 'BASIC'
        WHEN name LIKE '%Snorkel%' THEN 'MODERATE'
        ELSE 'ANY'
    END as fitness_level,
    CASE 
        WHEN name LIKE '%Snorkel%' THEN 'BASIC'
        WHEN name LIKE '%Island%' THEN 'BASIC'
        ELSE 'NONE'
    END as swimming_ability,
    is_active,
    CASE WHEN name LIKE '%Sunset%' OR name LIKE '%Party%' THEN true ELSE false END as is_featured,
    'Free cancellation up to 24 hours before tour. 50% refund for cancellations within 24 hours. No refund for no-shows.' as cancellation_policy,
    'Tours may be cancelled or modified due to weather conditions. Full refund or rescheduling offered for weather cancellations.' as weather_policy,
    'All participants must complete safety briefing. Life jackets mandatory. Children must be accompanied by adults.' as safety_guidelines,
    CASE 
        WHEN name LIKE '%Snorkel%' THEN 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
        WHEN name LIKE '%Fish%' THEN 'https://images.unsplash.com/photo-1544551763-77ef2d0cfc6c?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
        WHEN name LIKE '%Island%' THEN 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
        WHEN name LIKE '%Sunset%' THEN 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
        WHEN name LIKE '%Party%' THEN 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
        ELSE 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
    END as featured_image,
    CASE 
        WHEN name LIKE '%Snorkel%' THEN '["Professional snorkeling equipment", "Safety briefing", "Experienced guide", "Life jackets", "Fresh towels", "Light lunch", "Refreshments", "Hotel transfers", "Insurance coverage"]'
        WHEN name LIKE '%Fish%' THEN '["Fishing equipment", "Bait and tackle", "Experienced captain", "Safety equipment", "Refreshments", "Fish cleaning service", "Hotel transfers", "Insurance coverage"]'
        WHEN name LIKE '%Island%' THEN '["Boat transportation", "Island exploration guide", "Snorkeling equipment", "Beach access", "Lunch", "Refreshments", "Hotel transfers", "Insurance coverage"]'
        WHEN name LIKE '%Sunset%' THEN '["Sunset cruise", "Welcome drink", "Light dinner", "Professional crew", "Comfortable seating", "Music system", "Hotel transfers", "Insurance coverage"]'
        WHEN name LIKE '%Party%' THEN '["Live DJ entertainment", "Premium open bar", "Gourmet midnight feast", "Professional photography", "Welcome cocktail", "Champagne toast", "Dance floors", "Professional crew"]'
        ELSE '["Professional service", "Safety equipment", "Refreshments", "Hotel transfers", "Insurance coverage"]'
    END as included_items,
    '["Personal items", "Gratuities", "Additional beverages", "Underwater camera rental", "Personal travel insurance"]' as excluded_items,
    CASE 
        WHEN name LIKE '%Snorkel%' THEN '["Mask and snorkel", "Fins", "Life jacket", "Wetsuit if needed", "First aid kit"]'
        WHEN name LIKE '%Fish%' THEN '["Fishing rods", "Reels", "Bait and tackle", "Life jackets", "Cooler", "First aid kit"]'
        ELSE '["Safety equipment", "Life jackets", "First aid kit"]'
    END as equipment_provided,
    CASE 
        WHEN name LIKE '%Snorkel%' THEN '["Swimwear", "Sunscreen (reef-safe)", "Hat and sunglasses", "Change of clothes", "Waterproof bag"]'
        WHEN name LIKE '%Party%' THEN '["Party attire", "Comfortable dancing shoes", "Light jacket", "Waterproof phone case", "Personal medications"]'
        ELSE '["Swimwear", "Sunscreen", "Hat and sunglasses", "Change of clothes", "Personal items"]'
    END as what_to_bring,
    'Chalong Pier, Phuket' as meeting_point,
    'Chalong Pier' as departure_location,
    CASE WHEN name LIKE '%Party%' THEN 24 ELSE 2 END as advance_booking_required,
    true as instant_confirmation
FROM tour_types_old
WHERE is_active = 1;

-- 3. Recreate tour_types table to reference tour_items
DELETE FROM tour_types;
INSERT INTO tour_types (tour_item_id, name, description, base_price, duration_minutes, max_capacity, is_active)
SELECT 
    ti.id as tour_item_id,
    ti.name,
    ti.short_description,
    ti.base_price,
    ti.duration_minutes,
    ti.max_capacity,
    ti.is_active
FROM tour_items ti;

-- 4. Update tour_schedules to reference tour_items
UPDATE tour_schedules 
SET tour_item_id = (
    SELECT ti.id 
    FROM tour_items ti 
    JOIN tour_types_old tto ON ti.name = tto.name 
    WHERE tour_schedules.tour_type_id = tto.id
);

-- 5. Create scheduling patterns from existing recurring patterns
INSERT INTO tour_scheduling_patterns (
    tour_item_id, boat_id, pattern_type, name, description,
    departure_time, return_time, days_of_week, start_date, end_date,
    price_per_person, available_spots, status
)
SELECT 
    ti.id as tour_item_id,
    rtp.boat_id,
    'DAILY' as pattern_type,
    rtp.name,
    'Daily recurring tour pattern' as description,
    rtp.departure_time,
    rtp.return_time,
    rtp.days_of_week,
    rtp.start_date,
    rtp.end_date,
    rtp.price_per_person,
    rtp.available_spots,
    rtp.status
FROM recurring_tour_patterns rtp
JOIN tour_types_old tto ON rtp.tour_type_id = tto.id
JOIN tour_items ti ON ti.name = tto.name;

-- 6. Update existing schedules to link to scheduling patterns where applicable
UPDATE tour_schedules 
SET scheduling_pattern_id = (
    SELECT tsp.id 
    FROM tour_scheduling_patterns tsp 
    WHERE tsp.tour_item_id = tour_schedules.tour_item_id 
    LIMIT 1
),
is_auto_generated = true,
generation_date = DATE('now')
WHERE tour_item_id IS NOT NULL;