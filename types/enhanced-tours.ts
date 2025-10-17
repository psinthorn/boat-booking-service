// Enhanced Tour Management Types
// Comprehensive type definitions for the new tour structure

// Basic types used in relations
export interface Boat {
  id: number;
  name: string;
  type: string;
  capacity: number;
  description?: string;
  amenities?: string;
  hourly_rate?: number;
  daily_rate?: number;
  is_active: boolean;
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

export interface Booking {
  id: number;
  tour_schedule_id: number;
  customer_id: number;
  number_of_guests: number;
  total_amount: number;
  payment_status: 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';
  booking_status: 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED';
  special_requests?: string;
  created_at: string;
  updated_at: string;
}

export interface TourCategory {
  id: number;
  name: string;
  slug: string;
  title: string;
  meta_description?: string;
  keywords?: string;
  short_description?: string;
  long_description?: string;
  image_url?: string;
  icon?: string;
  sort_order: number;
  is_active: boolean;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
}

export interface TourItem {
  id: number;
  category_id: number;
  
  // Basic Info
  name: string;
  slug: string;
  
  // SEO & Marketing
  title: string;
  meta_description?: string;
  keywords?: string;
  tags?: string;
  
  // Content & Descriptions
  short_description: string;
  long_description?: string;
  highlights?: string; // JSON array
  
  // Itinerary & Planning
  itinerary?: string; // JSON object with timeline
  meeting_point?: string;
  pickup_locations?: string; // JSON array
  
  // Pricing & Duration
  base_price: number;
  duration_minutes: number;
  activity_duration_minutes?: number;
  
  // Capacity & Requirements
  max_capacity: number;
  min_capacity: number;
  age_requirement?: string;
  fitness_level: 'ANY' | 'BASIC' | 'MODERATE' | 'GOOD' | 'EXCELLENT';
  swimming_ability: 'NONE' | 'BASIC' | 'INTERMEDIATE' | 'ADVANCED';
  
  // Inclusions & Exclusions
  included_items?: string; // JSON array
  excluded_items?: string; // JSON array
  equipment_provided?: string; // JSON array
  what_to_bring?: string; // JSON array
  dietary_options?: string;
  
  // Policies & Terms
  cancellation_policy?: string;
  weather_policy?: string;
  safety_guidelines?: string;
  restrictions?: string;
  
  // Media & Visuals
  featured_image?: string;
  gallery_images?: string; // JSON array
  video_url?: string;
  virtual_tour_url?: string;
  
  // Location & Geography
  departure_location?: string;
  destination_locations?: string; // JSON array
  geographic_area?: string;
  gps_coordinates?: string; // JSON object
  
  // Seasonality & Availability
  seasonal_availability?: string; // JSON object
  best_time_to_visit?: string;
  weather_dependency: boolean;
  
  // Certification & Quality
  certifications?: string; // JSON array
  awards?: string; // JSON array
  difficulty_rating: number; // 1-5
  
  // Booking & Operations
  advance_booking_required: number; // hours
  instant_confirmation: boolean;
  group_discount_available: boolean;
  private_option_available: boolean;
  
  // Status & Management
  is_active: boolean;
  is_featured: boolean;
  is_bestseller: boolean;
  is_new: boolean;
  sort_order: number;
  
  // Analytics & Performance
  view_count: number;
  booking_count: number;
  average_rating: number;
  review_count: number;
  
  // Timestamps
  created_at: string;
  updated_at: string;
  
  // Relations
  category?: TourCategory;
  scheduling_patterns?: TourSchedulingPattern[];
  reviews?: TourReview[];
  faqs?: TourFAQ[];
}

export interface TourSchedulingPattern {
  id: number;
  tour_item_id: number;
  boat_id: number;
  
  // Pattern Info
  pattern_type: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'SEASONAL' | 'ONE_TIME';
  name: string;
  description?: string;
  
  // Time Scheduling
  departure_time?: string; // TIME format
  return_time?: string; // TIME format
  days_of_week?: string; // Comma-separated
  specific_dates?: string; // JSON array
  
  // Date Range
  start_date: string;
  end_date?: string;
  
  // Pricing & Capacity
  price_per_person: number;
  available_spots: number;
  price_adjustments?: string; // JSON object
  
  // Generation Rules
  generate_days_ahead: number;
  stop_booking_hours: number;
  
  status: 'ACTIVE' | 'INACTIVE' | 'ARCHIVED';
  created_at: string;
  updated_at: string;
  
  // Relations
  tour_item?: TourItem;
  boat?: Boat;
  generated_schedules?: TourSchedule[];
}

export interface TourSchedule {
  id: number;
  scheduling_pattern_id?: number;
  tour_item_id: number;
  boat_id: number;
  
  departure_datetime: string;
  return_datetime: string;
  
  price_per_person: number;
  available_spots: number;
  total_spots: number;
  
  status: 'SCHEDULED' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED';
  cancellation_reason?: string;
  special_notes?: string;
  
  // Auto-generation tracking
  is_auto_generated: boolean;
  generation_date?: string;
  
  created_at: string;
  updated_at: string;
  
  // Relations
  scheduling_pattern?: TourSchedulingPattern;
  tour_item?: TourItem;
  boat?: Boat;
  bookings?: Booking[];
}

export interface TourReview {
  id: number;
  tour_item_id: number;
  booking_id?: number;
  customer_id?: number;
  
  rating: number; // 1-5
  title?: string;
  review_text?: string;
  pros?: string;
  cons?: string;
  
  // Review metadata
  is_verified: boolean;
  is_featured: boolean;
  helpful_votes: number;
  
  // Response
  response_text?: string;
  response_date?: string;
  
  created_at: string;
  updated_at: string;
  
  // Relations
  tour_item?: TourItem;
  customer?: Customer;
}

export interface TourFAQ {
  id: number;
  tour_item_id?: number;
  category_id?: number;
  
  question: string;
  answer: string;
  sort_order: number;
  is_featured: boolean;
  
  created_at: string;
  updated_at: string;
  
  // Relations
  tour_item?: TourItem;
  category?: TourCategory;
}

// Utility types for parsing JSON fields
export interface TourHighlights {
  [key: number]: string;
}

export interface TourItinerary {
  [time: string]: string;
}

export interface SeasonalAvailability {
  available_months: number[];
  best_months: number[];
  note?: string;
}

export interface PriceAdjustments {
  peak_season_multiplier?: number;
  weekend_multiplier?: number;
  holiday_multiplier?: number;
  group_discount_threshold?: number;
  group_discount_percentage?: number;
}

export interface GPSCoordinates {
  latitude: number;
  longitude: number;
}

// API Response types
export interface TourCategoryResponse {
  categories: TourCategory[];
  total: number;
}

export interface TourItemResponse {
  tour_items: TourItem[];
  total: number;
  has_more: boolean;
}

export interface TourItemDetail extends TourItem {
  category: TourCategory;
  upcoming_schedules: TourSchedule[];
  recent_reviews: TourReview[];
  faqs: TourFAQ[];
  related_tours: TourItem[];
}

// Search and filter types
export interface TourSearchFilters {
  category_id?: number;
  price_min?: number;
  price_max?: number;
  duration_min?: number;
  duration_max?: number;
  fitness_level?: string[];
  swimming_ability?: string[];
  available_date?: string;
  tags?: string[];
  featured_only?: boolean;
  bestseller_only?: boolean;
  instant_confirmation?: boolean;
  group_friendly?: boolean;
}

export interface TourSearchResponse {
  tours: TourItem[];
  filters: {
    categories: { id: number; name: string; count: number }[];
    price_range: { min: number; max: number };
    duration_range: { min: number; max: number };
    available_tags: string[];
  };
  total: number;
  page: number;
  per_page: number;
  has_more: boolean;
}