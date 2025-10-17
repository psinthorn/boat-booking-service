'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Calendar, Clock, Users, MapPin, Star, Anchor } from 'lucide-react';

interface TourType {
  id: number;
  name: string;
  description: string;
  base_price: number;
  duration_minutes: number;
  max_capacity: number;
  features: string;
  is_active: boolean;
}

interface UpcomingTour {
  id: number;
  tour_name: string;
  description: string;
  boat_name: string;
  departure_date: string;
  departure_time: string;
  price_per_seat: number;
  available_seats: number;
  is_recurring: boolean;
}

interface TourExperienceProps {
  tourTypes: TourType[];
  upcomingTours: UpcomingTour[];
}

export default function TourExperience({ tourTypes, upcomingTours }: TourExperienceProps) {
  const [activeTab, setActiveTab] = useState<'types' | 'upcoming'>('types');

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
    }
    return `${mins}m`;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      weekday: 'short', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const tourImages = {
    'Sunset Cruise': 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    'Snorkeling Adventure': 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    'Fishing Trip': 'https://images.unsplash.com/photo-1544551763-77ef2d0cfc6c?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    'Island Hopping': 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    'Fullmoon Party': 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
  };

  return (
    <section id="experiences" className="py-16 sm:py-24 bg-gradient-to-br from-blue-50 to-cyan-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
            Tour Experiences
          </h2>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            Choose from our signature tour types or book an upcoming experience. 
            Daily recurring tours ensure you'll always find the perfect adventure.
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex justify-center mb-8">
          <div className="bg-white rounded-lg p-1 shadow-md">
            <button
              onClick={() => setActiveTab('types')}
              className={`px-6 py-2 rounded-md font-medium transition-all duration-200 ${
                activeTab === 'types'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Tour Types
            </button>
            <button
              onClick={() => setActiveTab('upcoming')}
              className={`px-6 py-2 rounded-md font-medium transition-all duration-200 ${
                activeTab === 'upcoming'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Upcoming Tours
            </button>
          </div>
        </div>

        {/* Tour Types Tab */}
        {activeTab === 'types' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {tourTypes.map((tour) => (
              <div
                key={tour.id}
                className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
              >
                {/* Tour Image */}
                <div className="relative h-48 overflow-hidden">
                  <Image
                    src={tourImages[tour.name as keyof typeof tourImages] || tourImages['Sunset Cruise']}
                    alt={tour.name}
                    fill
                    className="object-cover transition-transform duration-300 hover:scale-110"
                  />
                  <div className="absolute top-4 right-4 bg-blue-600 text-white px-3 py-1 rounded-full text-sm font-semibold">
                    ${tour.base_price}
                  </div>
                  <div className="absolute bottom-4 left-4 bg-black bg-opacity-50 text-white px-3 py-1 rounded-full text-sm">
                    {formatDuration(tour.duration_minutes)}
                  </div>
                </div>

                {/* Tour Content */}
                <div className="p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{tour.name}</h3>
                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">{tour.description}</p>
                  
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center text-gray-500 text-sm">
                      <Users className="w-4 h-4 mr-1" />
                      <span>Up to {tour.max_capacity}</span>
                    </div>
                    <div className="flex items-center text-yellow-500">
                      <Star className="w-4 h-4 fill-current" />
                      <Star className="w-4 h-4 fill-current" />
                      <Star className="w-4 h-4 fill-current" />
                      <Star className="w-4 h-4 fill-current" />
                      <Star className="w-4 h-4 fill-current" />
                    </div>
                  </div>

                  <Link
                    href={`/booking?tour_type=${tour.id}`}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200 text-center block"
                  >
                    Book Now
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Upcoming Tours Tab */}
        {activeTab === 'upcoming' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {upcomingTours.length > 0 ? (
              upcomingTours.map((tour, index) => (
                <div
                  key={`${tour.id}-${index}`}
                  className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
                >
                  {/* Tour Header */}
                  <div className="relative p-6 bg-gradient-to-r from-blue-600 to-cyan-600 text-white">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-xl font-bold">{tour.tour_name}</h3>
                      {tour.is_recurring && (
                        <span className="bg-white text-blue-600 px-2 py-1 rounded-full text-xs font-semibold">
                          Daily
                        </span>
                      )}
                    </div>
                    <div className="flex items-center text-blue-100">
                      <Anchor className="w-4 h-4 mr-2" />
                      <span className="text-sm">{tour.boat_name}</span>
                    </div>
                  </div>

                  {/* Tour Details */}
                  <div className="p-6">
                    <div className="space-y-3 mb-6">
                      <div className="flex items-center text-gray-600">
                        <Calendar className="w-4 h-4 mr-3 text-blue-600" />
                        <span>{formatDate(tour.departure_date)}</span>
                      </div>
                      <div className="flex items-center text-gray-600">
                        <Clock className="w-4 h-4 mr-3 text-blue-600" />
                        <span>{tour.departure_time}</span>
                      </div>
                      <div className="flex items-center text-gray-600">
                        <Users className="w-4 h-4 mr-3 text-blue-600" />
                        <span>{tour.available_seats} seats available</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between mb-4">
                      <div className="text-2xl font-bold text-blue-600">
                        ${tour.price_per_seat}
                        <span className="text-sm text-gray-500 font-normal">/person</span>
                      </div>
                      <div className={`px-3 py-1 rounded-full text-sm font-semibold ${
                        tour.available_seats > 5 
                          ? 'bg-green-100 text-green-800' 
                          : tour.available_seats > 0
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {tour.available_seats > 5 
                          ? 'Available' 
                          : tour.available_seats > 0 
                          ? 'Few left'
                          : 'Sold out'
                        }
                      </div>
                    </div>

                    <Link
                      href={`/booking?date=${tour.departure_date}&tour_type=${tour.tour_name}`}
                      className={`w-full font-semibold py-3 px-4 rounded-lg transition-colors duration-200 text-center block ${
                        tour.available_seats > 0
                          ? 'bg-blue-600 hover:bg-blue-700 text-white'
                          : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      }`}
                    >
                      {tour.available_seats > 0 ? 'Book This Tour' : 'Fully Booked'}
                    </Link>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full text-center py-12">
                <div className="text-gray-400 mb-4">
                  <Calendar className="w-16 h-16 mx-auto" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No Upcoming Tours</h3>
                <p className="text-gray-600 mb-6">
                  Check back soon for new tour schedules or browse our tour types to request a booking.
                </p>
                <Link
                  href="/booking"
                  className="inline-flex items-center px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors duration-200"
                >
                  Browse All Tours
                </Link>
              </div>
            )}
          </div>
        )}

        {/* Bottom CTA */}
        <div className="text-center mt-12">
          <div className="bg-white rounded-2xl shadow-lg p-8 max-w-3xl mx-auto">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">
              Can't find what you're looking for?
            </h3>
            <p className="text-gray-600 mb-6">
              Our daily recurring tours ensure flexible scheduling, or contact us for custom experiences.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/booking"
                className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors duration-200"
              >
                View All Available Tours
              </Link>
              <Link
                href="#contact"
                className="px-8 py-3 bg-gray-100 hover:bg-gray-200 text-gray-900 font-semibold rounded-lg transition-colors duration-200"
              >
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}