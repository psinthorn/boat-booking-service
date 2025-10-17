-- Sample Data for Enhanced Tour Structure
-- This shows how the new comprehensive tour system would work

-- Tour Categories
INSERT INTO tour_categories (name, slug, title, meta_description, keywords, short_description, long_description, icon, sort_order, is_featured) VALUES
('Adventure Tours', 'adventure-tours', 'Best Adventure Tours in Phuket | Water Sports & Exploration', 'Discover thrilling water adventures in Phuket. Snorkeling, diving, and island hopping tours with professional guides and top-quality equipment.', 'adventure tours, snorkeling, diving, water sports, island hopping, phuket', 'Thrilling water adventures and exploration tours for the adventurous spirit.', 'Our adventure tours combine excitement with safety, offering unforgettable experiences in Phuket''s crystal-clear waters. From coral reef snorkeling to deep-sea fishing, every tour is designed to create lasting memories while ensuring your safety and comfort.', '🏄‍♂️', 1, true),

('Luxury Experiences', 'luxury-experiences', 'Luxury Boat Tours Phuket | Premium Sunset Cruises', 'Indulge in luxury with our premium boat tours. Sunset cruises, private charters, and VIP experiences with gourmet dining and exceptional service.', 'luxury tours, sunset cruise, private charter, premium, VIP, phuket', 'Premium experiences with exceptional service and luxury amenities.', 'Elevate your Phuket experience with our luxury tour collection. Each tour features premium amenities, gourmet cuisine, and personalized service to create an unforgettable journey on the Andaman Sea.', '🥂', 2, true),

('Party & Celebration', 'party-celebration', 'Party Boat Tours Phuket | Celebrations on Water', 'Celebrate in style with our party boat tours. Full moon parties, birthday celebrations, and group events with music, dancing, and open bar.', 'party boat, full moon party, celebration, birthday, group events, phuket', 'Unforgettable celebrations and party experiences on the water.', 'Turn any occasion into an extraordinary celebration with our party boat experiences. From full moon parties to private celebrations, we provide the perfect setting for memorable moments with friends and loved ones.', '🎉', 3, true);

-- Tour Items with comprehensive content
INSERT INTO tour_items (
    category_id, name, slug, title, meta_description, keywords, tags,
    short_description, long_description, highlights, itinerary,
    meeting_point, pickup_locations, base_price, duration_minutes, activity_duration_minutes,
    max_capacity, min_capacity, age_requirement, fitness_level, swimming_ability,
    included_items, excluded_items, equipment_provided, what_to_bring,
    cancellation_policy, weather_policy, safety_guidelines,
    featured_image, gallery_images, departure_location, destination_locations,
    seasonal_availability, weather_dependency, advance_booking_required,
    instant_confirmation, is_featured, is_bestseller
) VALUES
(1, 'Coral Reef Snorkeling Adventure', 'coral-reef-snorkeling-adventure', 
 'Coral Reef Snorkeling Tour Phuket | Best Underwater Experience', 
 'Explore vibrant coral reefs and tropical fish on our guided snorkeling tour. Professional equipment, safety briefing, and underwater photography included.', 
 'coral reef snorkeling, underwater tour, tropical fish, phuket snorkeling, marine life', 
 'snorkeling,coral reef,marine life,underwater,tropical fish,guided tour',
 'Discover the underwater world of Phuket with our professional snorkeling tour. Explore vibrant coral reefs teeming with tropical fish in crystal-clear waters.',
 'Immerse yourself in the spectacular underwater world surrounding Phuket''s pristine islands. Our coral reef snorkeling adventure takes you to the most beautiful and diverse reef systems in the Andaman Sea. With professional guides, top-quality equipment, and small group sizes, you''ll experience the magic of the underwater world safely and comfortably. Whether you''re a beginner or experienced snorkeler, our expert team will ensure you have an unforgettable aquatic adventure.',
 '["Pristine coral reef exploration", "Diverse marine life encounters", "Professional snorkeling equipment", "Expert guide instruction", "Small group experience", "Underwater photography", "Safety briefing and support"]',
 '{"09:00": "Hotel pickup and transfer to marina", "09:30": "Welcome briefing and equipment fitting", "10:00": "Depart to snorkeling sites", "10:45": "First snorkeling site - Coral Garden", "11:45": "Move to second location", "12:00": "Second snorkeling site - Fish Bowl Reef", "13:00": "Lunch and refreshments on boat", "14:00": "Optional third snorkeling site", "15:00": "Return journey begins", "15:45": "Arrive at marina", "16:00": "Transfer back to hotel"}',
 'Chalong Pier, Phuket', 
 '["Major hotels in Patong", "Major hotels in Kata/Karon", "Major hotels in Chalong", "Phuket Town central locations"]',
 1800, 240, 180, 10, 2, 'All ages (children under 12 with guardian)', 'BASIC', 'BASIC',
 '["Professional snorkeling equipment", "Safety briefing", "Experienced guide", "Life jackets", "Fresh towels", "Light lunch", "Refreshments", "Hotel transfers", "Insurance coverage"]',
 '["Personal items", "Underwater camera (available for rent)", "Gratuities", "Additional beverages"]',
 '["Mask and snorkel", "Fins", "Life jacket", "Wetsuit (if needed)", "First aid kit"]',
 '["Swimwear", "Sunscreen (reef-safe)", "Hat and sunglasses", "Change of clothes", "Waterproof bag for valuables"]',
 'Free cancellation up to 24 hours before tour. 50% refund for cancellations within 24 hours. No refund for no-shows.',
 'Tours may be cancelled or modified due to weather conditions. Full refund or rescheduling offered for weather cancellations.',
 'All participants must complete safety briefing. Swimming ability required. Children under 12 must be accompanied by adult. Life jackets mandatory.',
 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
 '["https://images.unsplash.com/photo-1559827260-dc66d52bef19", "https://images.unsplash.com/photo-1583212292454-1fe6229603b7", "https://images.unsplash.com/photo-1591814468924-caf88d1232e1"]',
 'Chalong Pier', '["Coral Garden", "Fish Bowl Reef", "Tropical Fish Sanctuary"]',
 '{"available_months": [1,2,3,4,5,10,11,12], "best_months": [1,2,3,11,12], "note": "Closed during monsoon season (June-September)"}',
 true, 2, true, true, true);

-- Add Full Moon Party with comprehensive details
INSERT INTO tour_items (
    category_id, name, slug, title, meta_description, keywords, tags,
    short_description, long_description, highlights, itinerary,
    meeting_point, base_price, duration_minutes, activity_duration_minutes,
    max_capacity, min_capacity, age_requirement, fitness_level,
    included_items, excluded_items, what_to_bring,
    cancellation_policy, weather_policy,
    featured_image, departure_location, destination_locations,
    advance_booking_required, instant_confirmation, is_featured, is_bestseller
) VALUES
(3, 'Full Moon Party Experience', 'full-moon-party-experience',
 'Full Moon Party Boat Phuket | Ultimate Moonlight Celebration', 
 'Join the ultimate full moon party experience on the water. Live DJ, open bar, gourmet midnight feast, and dancing under the stars in Phuket.',
 'full moon party, party boat, phuket nightlife, moonlight celebration, DJ party, open bar',
 'full moon,party,nightlife,DJ,dancing,open bar,celebration,moonlight',
 'Experience the magic of a full moon party on the water with live DJ, open bar, gourmet feast, and dancing under the spectacular moonlit sky.',
 'Join us for the most exclusive party experience in Phuket - our Full Moon Party on the water! Dance under the stars as the full moon illuminates the Andaman Sea, creating a magical atmosphere you''ll never forget. With a professional DJ spinning the hottest tracks, premium open bar service, and a gourmet midnight feast, this is the ultimate celebration for those seeking an extraordinary night out. Our spacious party boat provides the perfect venue with multiple decks, premium sound system, and stunning 360-degree ocean views.',
 '["Live DJ with premium sound system", "Premium open bar all night", "Gourmet midnight feast", "Multiple dance floors", "Professional photography", "Spectacular moonlit views", "VIP party atmosphere", "Safe and professional crew"]',
 '{"19:00": "Guests arrive and welcome cocktails", "19:30": "Departure and sunset viewing", "20:00": "DJ starts and dancing begins", "21:00": "Full moon rise celebration", "22:00": "Gourmet dinner service", "23:00": "Peak party time", "00:00": "Midnight feast and champagne toast", "01:00": "Continued dancing", "02:00": "Wind down and return", "03:00": "Arrival back at marina"}',
 'Patong Marina, Phuket', 4500, 480, 420, 50, 8, '21+', 'ANY',
 '["Live DJ entertainment", "Premium open bar", "Gourmet midnight feast", "Professional photography", "Welcome cocktail", "Champagne toast", "Dance floors", "Professional crew", "Safety equipment"]',
 '["Hotel transfers", "Personal beverages beyond open bar", "Gratuities", "Additional food", "Personal items"]',
 '["Party attire", "Comfortable dancing shoes", "Light jacket for evening", "Waterproof phone case", "Personal medications"]',
 'Free cancellation up to 48 hours before event. 25% refund for cancellations within 48 hours due to limited availability.',
 'Full moon parties are weather dependent. Events cancelled for safety will be rescheduled to next full moon with full credit.',
 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
 'Patong Marina', '["Open Ocean under Full Moon"]',
 24, true, true, true);