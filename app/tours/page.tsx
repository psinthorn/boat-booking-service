'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import Navigation from '@/components/landing/Navigation';
import Footer from '@/components/landing/Footer';
import WeatherWidget from '@/components/weather/WeatherWidget';
import { 
  Clock, 
  Users, 
  MapPin, 
  Star, 
  Calendar,
  ArrowLeft,
  Filter,
  Search,
  Play,
  Heart,
  Share2
} from 'lucide-react';

interface Tour {
  id: string;
  name: string;
  description: string;
  short_description: string;
  duration_minutes: number;
  max_capacity: number;
  base_price: number;
  category: string;
  image_url: string;
  gallery_images: string[];
  video_url?: string;
  highlights: string[];
  included: string[];
  excluded: string[];
  meeting_point: string;
  difficulty: 'Easy' | 'Moderate' | 'Challenging';
  rating: number;
  review_count: number;
  is_featured: boolean;
  next_available: string;
}

const sampleTours: Tour[] = [
  {
    id: '1',
    name: 'Sunset Island Adventure',
    description: 'Experience the breathtaking beauty of our islands during golden hour. This premium tour takes you to secluded beaches, hidden coves, and pristine snorkeling spots while you enjoy complimentary refreshments and professional photography.',
    short_description: 'Magical sunset cruise with island exploration and snorkeling',
    duration_minutes: 180,
    max_capacity: 12,
    base_price: 149,
    category: 'Sunset Tours',
    image_url: '/images/tours/sunset-tour-hero.jpg',
    gallery_images: [
      '/images/tours/sunset-1.jpg',
      '/images/tours/sunset-2.jpg',
      '/images/tours/sunset-3.jpg',
      '/images/tours/sunset-4.jpg',
    ],
    video_url: '/videos/sunset-tour-preview.mp4',
    highlights: [
      'Visit 3 pristine islands',
      'Snorkeling equipment included',
      'Professional photography',
      'Complimentary refreshments',
      'Small group experience'
    ],
    included: ['Snorkeling gear', 'Life jackets', 'Refreshments', 'Professional guide', 'Photos'],
    excluded: ['Hotel pickup', 'Gratuities', 'Meals'],
    meeting_point: 'Marina Bay Dock 3',
    difficulty: 'Easy',
    rating: 4.9,
    review_count: 342,
    is_featured: true,
    next_available: '2025-10-18T15:30:00'
  },
  {
    id: '2',
    name: 'Deep Sea Fishing Expedition',
    description: 'Join our experienced captains for an unforgettable deep sea fishing adventure. We provide all equipment and expertise needed to land the catch of a lifetime in the rich waters surrounding our islands.',
    short_description: 'Professional deep sea fishing with expert crew',
    duration_minutes: 360,
    max_capacity: 8,
    base_price: 299,
    category: 'Fishing Tours',
    image_url: '/images/tours/fishing-tour-hero.jpg',
    gallery_images: [
      '/images/tours/fishing-1.jpg',
      '/images/tours/fishing-2.jpg',
      '/images/tours/fishing-3.jpg',
      '/images/tours/fishing-4.jpg',
    ],
    video_url: '/videos/fishing-tour-preview.mp4',
    highlights: [
      'Professional fishing equipment',
      'Experienced crew guidance',
      'Fish cleaning service',
      'Lunch included',
      '6-hour adventure'
    ],
    included: ['Fishing rods & reels', 'Bait & tackle', 'Lunch', 'Beverages', 'Fish cleaning'],
    excluded: ['Fishing license', 'Transportation', 'Gratuities'],
    meeting_point: 'Harbor Point Marina',
    difficulty: 'Moderate',
    rating: 4.7,
    review_count: 198,
    is_featured: true,
    next_available: '2025-10-19T06:00:00'
  },
  {
    id: '3',
    name: 'Coral Reef Discovery',
    description: 'Explore vibrant coral reefs teeming with tropical marine life. This eco-friendly tour includes guided snorkeling, marine biology education, and visits to protected reef areas.',
    short_description: 'Educational snorkeling tour of pristine coral reefs',
    duration_minutes: 240,
    max_capacity: 16,
    base_price: 89,
    category: 'Snorkeling Tours',
    image_url: '/images/tours/reef-tour-hero.jpg',
    gallery_images: [
      '/images/tours/reef-1.jpg',
      '/images/tours/reef-2.jpg',
      '/images/tours/reef-3.jpg',
      '/images/tours/reef-4.jpg',
    ],
    highlights: [
      'Visit 2 protected reef sites',
      'Marine biology guide',
      'Underwater photography tips',
      'Light refreshments',
      'Educational materials'
    ],
    included: ['Snorkeling gear', 'Marine guide', 'Refreshments', 'Educational booklet'],
    excluded: ['Underwater camera', 'Towels', 'Transportation'],
    meeting_point: 'Reef Center Dock',
    difficulty: 'Easy',
    rating: 4.8,
    review_count: 276,
    is_featured: false,
    next_available: '2025-10-18T09:00:00'
  },
  {
    id: '4',
    name: 'Private Luxury Charter',
    description: 'Experience ultimate luxury on your private yacht charter. Customizable itinerary, gourmet catering options, and dedicated crew for an exclusive maritime experience.',
    short_description: 'Exclusive private yacht with full customization',
    duration_minutes: 480,
    max_capacity: 6,
    base_price: 899,
    category: 'Private Charters',
    image_url: '/images/tours/luxury-charter-hero.jpg',
    gallery_images: [
      '/images/tours/luxury-1.jpg',
      '/images/tours/luxury-2.jpg',
      '/images/tours/luxury-3.jpg',
      '/images/tours/luxury-4.jpg',
    ],
    video_url: '/videos/luxury-charter-preview.mp4',
    highlights: [
      'Private yacht experience',
      'Customizable itinerary',
      'Dedicated crew service',
      'Gourmet catering options',
      'Premium amenities'
    ],
    included: ['Private yacht', 'Professional crew', 'Basic refreshments', 'Snorkeling gear'],
    excluded: ['Catering upgrade', 'Alcoholic beverages', 'Shore excursions'],
    meeting_point: 'VIP Marina Berth A',
    difficulty: 'Easy',
    rating: 5.0,
    review_count: 87,
    is_featured: true,
    next_available: '2025-10-20T10:00:00'
  },
  {
    id: '5',
    name: 'Dolphin Watching Safari',
    description: 'Embark on an exciting journey to observe dolphins in their natural habitat. Our experienced marine naturalists will guide you to the best spotting locations.',
    short_description: 'Wildlife watching tour with marine naturalist guide',
    duration_minutes: 150,
    max_capacity: 20,
    base_price: 79,
    category: 'Wildlife Tours',
    image_url: '/images/tours/dolphin-tour-hero.jpg',
    gallery_images: [
      '/images/tours/dolphin-1.jpg',
      '/images/tours/dolphin-2.jpg',
      '/images/tours/dolphin-3.jpg',
      '/images/tours/dolphin-4.jpg',
    ],
    highlights: [
      'Dolphin spotting guarantee*',
      'Marine naturalist guide',
      'Hydrophone listening',
      'Educational commentary',
      'Photo opportunities'
    ],
    included: ['Marine naturalist', 'Binoculars', 'Educational materials', 'Light snacks'],
    excluded: ['Camera equipment', 'Transportation', 'Gratuities'],
    meeting_point: 'Marine Education Center',
    difficulty: 'Easy',
    rating: 4.6,
    review_count: 423,
    is_featured: false,
    next_available: '2025-10-18T13:00:00'
  },
  {
    id: '6',
    name: 'Adventure Island Hopping',
    description: 'Full-day island hopping adventure visiting 4 unique islands. Includes beach time, hiking, snorkeling, and a traditional island lunch with local specialties.',
    short_description: 'Full-day adventure across 4 tropical islands',
    duration_minutes: 480,
    max_capacity: 14,
    base_price: 189,
    category: 'Island Tours',
    image_url: '/images/tours/island-hopping-hero.jpg',
    gallery_images: [
      '/images/tours/island-1.jpg',
      '/images/tours/island-2.jpg',
      '/images/tours/island-3.jpg',
      '/images/tours/island-4.jpg',
    ],
    video_url: '/videos/island-hopping-preview.mp4',
    highlights: [
      'Visit 4 unique islands',
      'Beach and hiking time',
      'Traditional island lunch',
      'Snorkeling opportunities',
      'Cultural experiences'
    ],
    included: ['Island lunch', 'Snorkeling gear', 'Hiking guide', 'Transportation between islands'],
    excluded: ['Personal expenses', 'Alcoholic beverages', 'Souvenir shopping'],
    meeting_point: 'Island Explorer Terminal',
    difficulty: 'Moderate',
    rating: 4.8,
    review_count: 156,
    is_featured: true,
    next_available: '2025-10-19T08:00:00'
  }
];

const categories = [
  { name: 'All Tours', count: 6, icon: '🌊' },
  { name: 'Sunset Tours', count: 1, icon: '🌅' },
  { name: 'Fishing Tours', count: 1, icon: '🎣' },
  { name: 'Snorkeling Tours', count: 1, icon: '🤿' },
  { name: 'Private Charters', count: 1, icon: '🛥️' },
  { name: 'Wildlife Tours', count: 1, icon: '🐬' },
  { name: 'Island Tours', count: 1, icon: '🏝️' }
];

export default function ToursPage() {
  const [selectedCategory, setSelectedCategory] = useState('All Tours');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('featured');
  const [favorites, setFavorites] = useState<string[]>([]);

  const filteredTours = sampleTours.filter(tour => {
    const matchesCategory = selectedCategory === 'All Tours' || tour.category === selectedCategory;
    const matchesSearch = tour.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         tour.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  }).sort((a, b) => {
    switch (sortBy) {
      case 'price-low': return a.base_price - b.base_price;
      case 'price-high': return b.base_price - a.base_price;
      case 'rating': return b.rating - a.rating;
      case 'duration': return b.duration_minutes - a.duration_minutes;
      default: return b.is_featured ? 1 : -1;
    }
  });

  const toggleFavorite = (tourId: string) => {
    setFavorites(prev => 
      prev.includes(tourId) 
        ? prev.filter(id => id !== tourId)
        : [...prev, tourId]
    );
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
    }
    return `${mins}m`;
  };

  const formatNextAvailable = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return 'Tomorrow';
    } else {
      return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-blue-600 to-blue-800 pt-20 pb-16">
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="max-w-3xl mx-auto">
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
              Discover Amazing Tours
            </h1>
            <p className="text-xl md:text-2xl text-blue-100 mb-8">
              From sunset cruises to deep sea fishing, find your perfect maritime adventure
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link 
                href="#tours" 
                className="bg-white text-blue-600 px-8 py-4 rounded-lg font-semibold hover:bg-blue-50 transition-colors"
              >
                Browse All Tours
              </Link>
              <Link 
                href="#featured" 
                className="border-2 border-white text-white px-8 py-4 rounded-lg font-semibold hover:bg-white hover:text-blue-600 transition-colors"
              >
                Featured Tours
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Search and Filter Section */}
      <section className="py-8 bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row gap-6 items-center">
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
              <input
                type="text"
                placeholder="Search tours..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Sort */}
            <div className="flex items-center gap-2">
              <Filter className="h-5 w-5 text-gray-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="featured">Featured First</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
                <option value="duration">Longest Duration</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap gap-3 justify-center lg:justify-start">
            {categories.map((category) => (
              <button
                key={category.name}
                onClick={() => setSelectedCategory(category.name)}
                className={`flex items-center gap-2 px-6 py-3 rounded-full font-medium transition-all ${
                  selectedCategory === category.name
                    ? 'bg-blue-600 text-white shadow-lg'
                    : 'bg-white text-gray-700 hover:bg-blue-50 border border-gray-200'
                }`}
              >
                <span>{category.icon}</span>
                <span>{category.name}</span>
                <span className="text-sm opacity-75">({category.count})</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Weather & Conditions Section */}
      <section className="py-8 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <WeatherWidget 
                showForecast={true}
                showMarineConditions={true}
                showTourSuitability={true}
                className="h-full"
              />
            </div>
            <div className="space-y-6">
              {/* Quick Weather Summary */}
              <WeatherWidget 
                compact={true}
                showForecast={false}
                showMarineConditions={false}
                showTourSuitability={true}
              />
              
              {/* Tour Tips */}
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Today's Tour Tips
                </h3>
                <div className="space-y-3 text-sm">
                  <div className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                    <p className="text-gray-600">
                      Check current weather conditions before booking
                    </p>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
                    <p className="text-gray-600">
                      Bring sunscreen, hat, and light jacket
                    </p>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2 flex-shrink-0"></div>
                    <p className="text-gray-600">
                      Tours may be rescheduled for safety reasons
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Tours Grid */}
      <section id="tours" className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredTours.map((tour) => (
              <div key={tour.id} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
                {/* Image */}
                <div className="relative h-64 bg-gray-200">
                  {tour.is_featured && (
                    <div className="absolute top-4 left-4 bg-yellow-500 text-white px-3 py-1 rounded-full text-sm font-semibold z-10">
                      Featured
                    </div>
                  )}
                  <button
                    onClick={() => toggleFavorite(tour.id)}
                    className="absolute top-4 right-4 p-2 bg-white/90 rounded-full hover:bg-white transition-colors z-10"
                  >
                    <Heart 
                      className={`h-5 w-5 ${
                        favorites.includes(tour.id) ? 'text-red-500 fill-current' : 'text-gray-400'
                      }`} 
                    />
                  </button>
                  {tour.video_url && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <button className="p-4 bg-black/50 rounded-full text-white hover:bg-black/70 transition-colors">
                        <Play className="h-8 w-8" />
                      </button>
                    </div>
                  )}
                  {/* Placeholder for actual image */}
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center">
                    <span className="text-white text-lg font-medium">{tour.category}</span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-6">
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="text-xl font-bold text-gray-900 line-clamp-2">{tour.name}</h3>
                    <div className="flex items-center gap-1 text-yellow-500 ml-2">
                      <Star className="h-4 w-4 fill-current" />
                      <span className="text-sm font-medium text-gray-700">{tour.rating}</span>
                    </div>
                  </div>

                  <p className="text-gray-600 mb-4 line-clamp-2">{tour.short_description}</p>

                  {/* Details */}
                  <div className="grid grid-cols-2 gap-4 mb-4 text-sm text-gray-500">
                    <div className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      <span>{formatDuration(tour.duration_minutes)}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Users className="h-4 w-4" />
                      <span>Up to {tour.max_capacity}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <MapPin className="h-4 w-4" />
                      <span>{tour.difficulty}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      <span>{formatNextAvailable(tour.next_available)}</span>
                    </div>
                  </div>

                  {/* Highlights */}
                  <div className="mb-4">
                    <div className="flex flex-wrap gap-1">
                      {tour.highlights.slice(0, 3).map((highlight, index) => (
                        <span 
                          key={index} 
                          className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full"
                        >
                          {highlight}
                        </span>
                      ))}
                      {tour.highlights.length > 3 && (
                        <span className="text-xs text-gray-500">+{tour.highlights.length - 3} more</span>
                      )}
                    </div>
                  </div>

                  {/* Price and Action */}
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-2xl font-bold text-gray-900">${tour.base_price}</div>
                      <div className="text-sm text-gray-500">per person</div>
                    </div>
                    <div className="flex gap-2">
                      <button className="p-2 text-gray-400 hover:text-blue-600 transition-colors">
                        <Share2 className="h-5 w-5" />
                      </button>
                      <Link
                        href={`/booking?tour=${tour.id}`}
                        className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium"
                      >
                        Book Now
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* No Results */}
          {filteredTours.length === 0 && (
            <div className="text-center py-12">
              <div className="text-gray-500 mb-4">
                <Search className="h-12 w-12 mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">No tours found</h3>
                <p>Try adjusting your search or filter criteria</p>
              </div>
              <button 
                onClick={() => {
                  setSearchTerm('');
                  setSelectedCategory('All Tours');
                }}
                className="text-blue-600 hover:text-blue-700 font-medium"
              >
                Clear all filters
              </button>
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-blue-600">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
            Can't Find What You're Looking For?
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Contact us to create a custom tour experience tailored just for you
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link 
              href="/contact" 
              className="bg-white text-blue-600 px-8 py-4 rounded-lg font-semibold hover:bg-blue-50 transition-colors"
            >
              Contact Us
            </Link>
            <Link 
              href="/booking" 
              className="border-2 border-white text-white px-8 py-4 rounded-lg font-semibold hover:bg-white hover:text-blue-600 transition-colors"
            >
              Book Private Charter
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}