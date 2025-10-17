'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';

export default function Testimonials() {
  const [currentTestimonial, setCurrentTestimonial] = useState(0);
  const [isAutoPlay, setIsAutoPlay] = useState(true);

  const testimonials = [
    {
      id: 1,
      name: 'Sarah Johnson',
      location: 'San Francisco, CA',
      rating: 5,
      text: 'Absolutely incredible experience! The sunset cruise was magical, and our captain was so knowledgeable about the local marine life. We saw dolphins and even a whale! The crew made us feel safe and welcome throughout the entire journey.',
      image: 'https://i.pravatar.cc/150?img=1',
      tour: 'Sunset Wildlife Cruise',
      date: '2 weeks ago'
    },
    {
      id: 2,
      name: 'Mike Chen',
      location: 'Seattle, WA',
      rating: 5,
      text: 'Best fishing charter I\'ve ever been on! Caught multiple fish including a beautiful salmon. The equipment was top-notch and the crew knew exactly where to go. Already planning our next trip!',
      image: 'https://i.pravatar.cc/150?img=2',
      tour: 'Deep Sea Fishing',
      date: '1 month ago'
    },
    {
      id: 3,
      name: 'Emily Rodriguez',
      location: 'Los Angeles, CA',
      rating: 5,
      text: 'Perfect for our family vacation! The kids were thrilled to see dolphins up close. The boat was comfortable and clean, and the staff went above and beyond to make it special for our children. Highly recommend!',
      image: 'https://i.pravatar.cc/150?img=3',
      tour: 'Family Adventure Tour',
      date: '3 weeks ago'
    },
    {
      id: 4,
      name: 'David Thompson',
      location: 'Portland, OR',
      rating: 5,
      text: 'Proposed to my girlfriend during the romantic dinner cruise and she said yes! The crew helped coordinate everything perfectly. The atmosphere was absolutely perfect with the sunset and calm waters.',
      image: 'https://i.pravatar.cc/150?img=4',
      tour: 'Romantic Dinner Cruise',
      date: '1 week ago'
    },
    {
      id: 5,
      name: 'Lisa Wang',
      location: 'Vancouver, BC',
      rating: 5,
      text: 'Amazing island hopping adventure! Each stop was more beautiful than the last. The snorkeling gear provided was excellent quality. This was the highlight of our entire vacation!',
      image: 'https://i.pravatar.cc/150?img=5',
      tour: 'Island Hopping Excursion',
      date: '2 months ago'
    }
  ];

  // Auto-advance testimonials
  useEffect(() => {
    if (!isAutoPlay) return;

    const interval = setInterval(() => {
      setCurrentTestimonial((prev) => (prev + 1) % testimonials.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [isAutoPlay, testimonials.length]);

  const nextTestimonial = () => {
    setCurrentTestimonial((prev) => (prev + 1) % testimonials.length);
    setIsAutoPlay(false);
  };

  const prevTestimonial = () => {
    setCurrentTestimonial((prev) => (prev - 1 + testimonials.length) % testimonials.length);
    setIsAutoPlay(false);
  };

  const goToTestimonial = (index: number) => {
    setCurrentTestimonial(index);
    setIsAutoPlay(false);
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <svg
        key={i}
        className={`w-5 h-5 ${i < rating ? 'text-yellow-400' : 'text-gray-300'}`}
        fill="currentColor"
        viewBox="0 0 20 20"
      >
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
      </svg>
    ));
  };

  return (
    <section className="py-16 sm:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
            What Our Guests Say
          </h2>
          <p className="text-lg sm:text-xl text-gray-600 max-w-3xl mx-auto">
            Don&apos;t just take our word for it. Here&apos;s what real customers have to say about their 
            unforgettable experiences with us.
          </p>
        </div>

        {/* Main Testimonial */}
        <div className="relative">
          <div className="bg-gradient-to-br from-blue-50 to-indigo-100 rounded-3xl p-8 sm:p-12 mb-8">
            <div className="max-w-4xl mx-auto">
              {/* Quote Icon */}
              <div className="flex justify-center mb-8">
                <svg className="w-12 h-12 text-blue-600 opacity-50" fill="currentColor" viewBox="0 0 32 32">
                  <path d="M10 8c-3.314 0-6 2.686-6 6s2.686 6 6 6c1.657 0 3.157-.67 4.243-1.757C15.33 17.157 16 15.657 16 14c0-1.657-.67-3.157-1.757-4.243C13.157 8.67 11.657 8 10 8zM26 8c-3.314 0-6 2.686-6 6s2.686 6 6 6c1.657 0 3.157-.67 4.243-1.757C31.33 17.157 32 15.657 32 14c0-1.657-.67-3.157-1.757-4.243C29.157 8.67 27.657 8 26 8z" />
                </svg>
              </div>

              {/* Testimonial Content */}
              <div className="text-center">
                <div className="flex justify-center mb-6">
                  {renderStars(testimonials[currentTestimonial].rating)}
                </div>

                <blockquote className="text-xl sm:text-2xl lg:text-3xl font-medium text-gray-900 mb-8 leading-relaxed">
                  &ldquo;{testimonials[currentTestimonial].text}&rdquo;
                </blockquote>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                  {/* Customer Photo */}
                  <div className="relative w-16 h-16 rounded-full overflow-hidden">
                    <Image
                      src={testimonials[currentTestimonial].image}
                      alt={testimonials[currentTestimonial].name}
                      fill
                      className="object-cover"
                    />
                  </div>

                  {/* Customer Info */}
                  <div className="text-center sm:text-left">
                    <h4 className="text-lg font-bold text-gray-900">
                      {testimonials[currentTestimonial].name}
                    </h4>
                    <p className="text-gray-600">{testimonials[currentTestimonial].location}</p>
                    <p className="text-sm text-blue-600 font-semibold">
                      {testimonials[currentTestimonial].tour} • {testimonials[currentTestimonial].date}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Navigation Arrows */}
          <button
            onClick={prevTestimonial}
            className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white shadow-lg rounded-full p-3 hover:bg-gray-50 transition-colors duration-200 z-10"
          >
            <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          <button
            onClick={nextTestimonial}
            className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white shadow-lg rounded-full p-3 hover:bg-gray-50 transition-colors duration-200 z-10"
          >
            <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>

        {/* Testimonial Indicators */}
        <div className="flex justify-center space-x-2 mb-12">
          {testimonials.map((_, index) => (
            <button
              key={index}
              onClick={() => goToTestimonial(index)}
              className={`w-3 h-3 rounded-full transition-all duration-300 ${
                index === currentTestimonial
                  ? 'bg-blue-600 w-8'
                  : 'bg-gray-300 hover:bg-gray-400'
              }`}
            />
          ))}
        </div>

        {/* Secondary Testimonials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {testimonials.slice(0, 3).map((testimonial) => (
            <div
              key={testimonial.id}
              className="bg-gray-50 rounded-2xl p-6 hover:shadow-lg transition-shadow duration-300"
            >
              <div className="flex items-center mb-4">
                {renderStars(testimonial.rating)}
              </div>
              
              <p className="text-gray-700 mb-4 line-clamp-3">
                &ldquo;{testimonial.text.substring(0, 150)}...&rdquo;
              </p>
              
              <div className="flex items-center">
                <div className="relative w-10 h-10 rounded-full overflow-hidden mr-3">
                  <Image
                    src={testimonial.image}
                    alt={testimonial.name}
                    fill
                    className="object-cover"
                  />
                </div>
                <div>
                  <h5 className="font-semibold text-gray-900">{testimonial.name}</h5>
                  <p className="text-sm text-gray-600">{testimonial.location}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Trust Badges */}
        <div className="mt-16 text-center">
          <div className="flex flex-wrap justify-center items-center gap-8 mb-8">
            <div className="flex items-center text-gray-600">
              <svg className="w-8 h-8 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span className="font-semibold">4.9/5 Average Rating</span>
            </div>
            <div className="flex items-center text-gray-600">
              <svg className="w-8 h-8 text-blue-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="font-semibold">1000+ Happy Customers</span>
            </div>
            <div className="flex items-center text-gray-600">
              <svg className="w-8 h-8 text-yellow-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
              <span className="font-semibold">TripAdvisor Excellence</span>
            </div>
          </div>

          <button className="bg-blue-600 text-white px-8 py-4 rounded-full text-lg font-semibold hover:bg-blue-700 transform hover:scale-105 transition-all duration-300 shadow-lg">
            Join Our Happy Customers
          </button>
        </div>
      </div>
    </section>
  );
}