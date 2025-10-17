'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function CTASection() {
  const [currentOffer, setCurrentOffer] = useState(0);
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0
  });

  const offers = [
    {
      id: 1,
      title: 'Early Bird Special',
      subtitle: 'Book 48 hours in advance',
      discount: '20% OFF',
      description: 'Save big when you plan ahead! Perfect for securing your preferred date and time.',
      validUntil: 'Limited time offer',
      code: 'EARLY20'
    },
    {
      id: 2,
      title: 'Family Package Deal',
      subtitle: 'Groups of 4 or more',
      discount: '25% OFF',
      description: 'Bring the whole family! Kids under 12 get additional 50% off with this package.',
      validUntil: 'Valid through summer',
      code: 'FAMILY25'
    },
    {
      id: 3,
      title: 'Sunset Romance',
      subtitle: 'Couples dinner cruise',
      discount: '$50 OFF',
      description: 'Perfect for anniversaries, proposals, or date nights. Includes premium dinner.',
      validUntil: 'Weekends only',
      code: 'ROMANCE50'
    }
  ];

  // Calculate time left for limited offers
  useEffect(() => {
    const targetDate = new Date();
    targetDate.setDate(targetDate.getDate() + 7); // 7 days from now

    const interval = setInterval(() => {
      const now = new Date().getTime();
      const distance = targetDate.getTime() - now;

      const days = Math.floor(distance / (1000 * 60 * 60 * 24));
      const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((distance % (1000 * 60)) / 1000);

      setTimeLeft({ days, hours, minutes, seconds });

      if (distance < 0) {
        clearInterval(interval);
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      }
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Auto-rotate offers
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentOffer((prev) => (prev + 1) % offers.length);
    }, 6000);

    return () => clearInterval(interval);
  }, [offers.length]);

  const benefits = [
    'Instant booking confirmation',
    'Free cancellation up to 24 hours',
    'Professional crew and equipment',
    'Complimentary refreshments',
    '100% safety guarantee',
    'Stunning photo opportunities'
  ];

  return (
    <section className="py-16 sm:py-24 bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0">
        <div className="absolute top-0 left-0 w-64 h-64 bg-white bg-opacity-5 rounded-full -translate-x-32 -translate-y-32"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-white bg-opacity-5 rounded-full translate-x-48 translate-y-48"></div>
        <div className="absolute top-1/2 left-1/2 w-32 h-32 bg-white bg-opacity-10 rounded-full -translate-x-16 -translate-y-16"></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left Column - Main CTA */}
          <div className="text-white">
            <div className="inline-block bg-white bg-opacity-20 text-white px-4 py-2 rounded-full text-sm font-semibold mb-6">
              🌊 Limited Time Offer
            </div>

            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
              Your Adventure
              <span className="block text-blue-200">Awaits!</span>
            </h2>

            <p className="text-xl sm:text-2xl text-blue-100 mb-8 leading-relaxed">
              Don&apos;t miss out on the boat tour experience of a lifetime. 
              Book now and create memories that will last forever.
            </p>

            {/* Current Offer */}
            <div className="bg-white bg-opacity-10 backdrop-blur-sm rounded-2xl p-6 mb-8">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4">
                <div>
                  <h3 className="text-2xl font-bold text-white mb-1">
                    {offers[currentOffer].title}
                  </h3>
                  <p className="text-blue-200">{offers[currentOffer].subtitle}</p>
                </div>
                <div className="text-right mt-2 sm:mt-0">
                  <div className="text-3xl font-bold text-yellow-300">
                    {offers[currentOffer].discount}
                  </div>
                  <div className="text-sm text-blue-200">
                    Code: {offers[currentOffer].code}
                  </div>
                </div>
              </div>
              <p className="text-blue-100 mb-4">
                {offers[currentOffer].description}
              </p>
              <div className="text-sm text-blue-200">
                {offers[currentOffer].validUntil}
              </div>
            </div>

            {/* Countdown Timer */}
            <div className="bg-black bg-opacity-20 rounded-xl p-4 mb-8">
              <div className="text-center">
                <div className="text-sm text-blue-200 mb-2">Offer expires in:</div>
                <div className="grid grid-cols-4 gap-2 sm:gap-4">
                  {[
                    { label: 'Days', value: timeLeft.days },
                    { label: 'Hours', value: timeLeft.hours },
                    { label: 'Min', value: timeLeft.minutes },
                    { label: 'Sec', value: timeLeft.seconds }
                  ].map((item) => (
                    <div key={item.label} className="text-center">
                      <div className="bg-white bg-opacity-20 rounded-lg p-2 mb-1">
                        <div className="text-xl sm:text-2xl font-bold text-white">
                          {item.value.toString().padStart(2, '0')}
                        </div>
                      </div>
                      <div className="text-xs text-blue-200">{item.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 mb-8">
              <Link
                href="/booking"
                className="flex-1 bg-white text-blue-600 px-8 py-4 rounded-full text-lg font-bold text-center hover:bg-blue-50 transform hover:scale-105 transition-all duration-300 shadow-lg"
              >
                Book Now & Save
              </Link>
              <Link
                href="/tours"
                className="flex-1 border-2 border-white text-white px-8 py-4 rounded-full text-lg font-bold text-center hover:bg-white hover:text-blue-600 transition-all duration-300"
              >
                View All Tours
              </Link>
            </div>

            {/* Trust Indicators */}
            <div className="flex flex-wrap items-center gap-6 text-blue-200">
              <div className="flex items-center">
                <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <span className="text-sm">Secure Booking</span>
              </div>
              <div className="flex items-center">
                <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <span className="text-sm">Certified Safe</span>
              </div>
              <div className="flex items-center">
                <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
                <span className="text-sm">4.9★ Rated</span>
              </div>
            </div>
          </div>

          {/* Right Column - Benefits & Stats */}
          <div className="text-white">
            <div className="bg-white bg-opacity-10 backdrop-blur-sm rounded-3xl p-8">
              <h3 className="text-2xl font-bold mb-6">What You Get</h3>
              
              <div className="space-y-4 mb-8">
                {benefits.map((benefit, index) => (
                  <div key={index} className="flex items-center">
                    <div className="flex-shrink-0 w-6 h-6 bg-green-400 rounded-full flex items-center justify-center mr-3">
                      <svg className="w-4 h-4 text-green-800" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <span className="text-blue-100">{benefit}</span>
                  </div>
                ))}
              </div>

              {/* Stats */}
              <div className="border-t border-white border-opacity-20 pt-6">
                <div className="grid grid-cols-2 gap-6">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-white mb-1">1000+</div>
                    <div className="text-sm text-blue-200">Happy Customers</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-white mb-1">4.9</div>
                    <div className="text-sm text-blue-200">Average Rating</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-white mb-1">15</div>
                    <div className="text-sm text-blue-200">Years Experience</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-white mb-1">100%</div>
                    <div className="text-sm text-blue-200">Safety Record</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Offer Indicators */}
            <div className="flex justify-center mt-6 space-x-2">
              {offers.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentOffer(index)}
                  className={`w-3 h-3 rounded-full transition-all duration-300 ${
                    index === currentOffer
                      ? 'bg-white w-8'
                      : 'bg-white bg-opacity-40 hover:bg-opacity-60'
                  }`}
                />
              ))}
            </div>

            {/* Emergency Contact */}
            <div className="text-center mt-8 text-blue-200">
              <p className="text-sm mb-2">Need immediate assistance?</p>
              <a 
                href="tel:+1-555-BOAT-FUN" 
                className="text-white font-semibold hover:underline"
              >
                Call +1 (555) BOAT-FUN
              </a>
            </div>
          </div>
        </div>

        {/* Bottom CTA Bar for Mobile */}
        <div className="mt-16 lg:hidden">
          <div className="bg-white bg-opacity-10 backdrop-blur-sm rounded-2xl p-6 text-center">
            <div className="text-2xl font-bold text-white mb-2">Ready to Book?</div>
            <div className="text-blue-200 mb-6">Join 1000+ satisfied customers</div>
            <Link
              href="/booking"
              className="inline-block bg-white text-blue-600 px-8 py-4 rounded-full text-lg font-bold hover:bg-blue-50 transform hover:scale-105 transition-all duration-300 shadow-lg"
            >
              Start Your Adventure
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}