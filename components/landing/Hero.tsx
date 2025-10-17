'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface UpcomingTour {
  id: number;
  tour_name: string;
  description: string;
  boat_name: string;
  departure_date: string;
  departure_time: string;
  price_per_seat: number;
  available_seats: number;
  is_recurring?: boolean;
}

interface HeroProps {
  upcomingTours?: any[];
}

export default function Hero({ upcomingTours }: HeroProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const heroSlides = [
    {
      title: "Discover Paradise",
      subtitle: "Unforgettable Boat Adventures",
      description: "Experience the beauty of crystal-clear waters, stunning sunsets, and marine wildlife on our premium boat tours.",
      image: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80",
      cta: "Book Your Adventure"
    },
    {
      title: "Sunset Tours",
      subtitle: "Magical Evening Cruises",
      description: "Watch the sun paint the sky in brilliant colors as you cruise through serene waters with your loved ones.",
      image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80",
      cta: "Book Sunset Tour"
    },
    {
      title: "Wildlife Encounters",
      subtitle: "Morning Adventure Tours",
      description: "Start your day with excitement as you encounter dolphins, sea turtles, and exotic marine life in their natural habitat.",
      image: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80",
      cta: "Explore Wildlife"
    }
  ];

  const currentHero = heroSlides[currentSlide];

  return (
    <section className="relative min-h-screen-mobile flex items-center justify-center overflow-hidden">
      {/* Background Image with Parallax Effect */}
      <div 
        className="absolute inset-0 bg-cover bg-center transition-all duration-1000 ease-in-out"
        style={{ backgroundImage: `url(${currentHero.image})` }}
      >
        <div className="absolute inset-0 bg-black/40"></div>
      </div>

      {/* Content */}
      <div className="relative z-10 text-center text-white px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full safe-area">
        <div className={`transform transition-all duration-1000 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
          
          {/* Main Title - Mobile Optimized */}
          <div className="mb-6 md:mb-8">
            <span className="block text-primary-300 text-base sm:text-lg md:text-xl lg:text-2xl font-normal mb-2 md:mb-4">
              {currentHero.subtitle}
            </span>
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold leading-tight">
              {currentHero.title}
            </h1>
          </div>

          {/* Description - Mobile Optimized */}
          <p className="text-base sm:text-lg md:text-xl lg:text-2xl mb-8 md:mb-12 max-w-3xl mx-auto leading-relaxed opacity-90 px-4">
            {currentHero.description}
          </p>

          {/* CTA Buttons - Mobile First */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-stretch sm:items-center mb-8 md:mb-12 px-4">
            <Link
              href="#tours"
              className="bg-primary-600 hover:bg-primary-700 active:bg-primary-800 text-white px-6 py-4 md:px-8 md:py-4 rounded-full text-base md:text-lg font-semibold transition-all duration-300 transform hover:scale-105 active:scale-95 shadow-lg touch-target"
            >
              {currentHero.cta}
            </Link>
            <Link
              href="#gallery"
              className="border-2 border-white text-white hover:bg-white hover:text-gray-900 active:bg-gray-100 px-6 py-4 md:px-8 md:py-4 rounded-full text-base md:text-lg font-semibold transition-all duration-300 transform hover:scale-105 active:scale-95 touch-target"
            >
              View Gallery
            </Link>
          </div>

          {/* Quick Tour Preview - Mobile Optimized */}
          {upcomingTours && upcomingTours.length > 0 && (
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 md:p-6 max-w-6xl mx-auto">
              <h3 className="text-lg md:text-xl font-semibold mb-4 text-primary-200">Next Available Tours</h3>
              
              {/* Mobile: Stack cards vertically, Desktop: Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {upcomingTours.slice(0, 3).map((tour) => (
                  <div key={`${tour.id}-${tour.departure_date}`} className="bg-white/20 rounded-lg p-4 backdrop-blur-sm relative touch-feedback">
                    {tour.is_recurring && (
                      <div className="absolute top-2 right-2 bg-success-500 text-white text-xs px-2 py-1 rounded-full">
                        Daily
                      </div>
                    )}
                    <h4 className="font-semibold text-base md:text-lg mb-2 line-clamp-1">{tour.tour_name}</h4>
                    <p className="text-sm opacity-90 mb-2 line-clamp-1">{tour.boat_name}</p>
                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center text-sm gap-2">
                      <span className="font-medium">{new Date(tour.departure_date).toLocaleDateString()}</span>
                      <span className="font-bold text-lg text-primary-200">${tour.price_per_seat}</span>
                    </div>
                    <div className="mt-2 text-xs opacity-80">
                      {tour.available_seats} seats available
                    </div>
                  </div>
                ))}
              </div>
              
              {/* Mobile: Show more tours link */}
              <div className="mt-4 text-center md:hidden">
                <Link
                  href="#tours"
                  className="inline-flex items-center text-sm font-medium text-primary-200 hover:text-white transition-colors"
                >
                  View all tours
                  <svg className="ml-1 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Slide Indicators - Mobile Optimized */}
      <div className="absolute bottom-20 md:bottom-8 left-1/2 transform -translate-x-1/2 flex space-x-3 z-10">
        {heroSlides.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentSlide(index)}
            className={`w-2 h-2 md:w-3 md:h-3 rounded-full transition-all duration-300 touch-target ${
              index === currentSlide ? 'bg-white scale-125' : 'bg-white/50'
            }`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>

      {/* Scroll Indicator - Hidden on mobile, shown on desktop */}
      <div className="hidden md:block absolute bottom-8 right-8 text-white animate-bounce">
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
        </svg>
      </div>

      {/* Floating Action Button for Mobile */}
      <Link
        href="#tours"
        className="fixed bottom-6 right-6 bg-primary-600 hover:bg-primary-700 active:bg-primary-800 text-white p-4 rounded-full shadow-lg z-50 md:hidden transform transition-all duration-300 hover:scale-110 active:scale-95 touch-target safe-bottom"
        aria-label="Book a tour"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      </Link>
    </section>
  );
}