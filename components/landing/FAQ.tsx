'use client';

import { useState } from 'react';

export default function FAQ() {
  const [openItems, setOpenItems] = useState<Set<number>>(new Set([0])); // First item open by default

  const faqs = [
    {
      id: 0,
      question: 'What should I bring on the boat tour?',
      answer: 'We recommend bringing sunscreen, a hat, comfortable clothing, and a light jacket for cooler weather. All safety equipment, life jackets, and refreshments are provided. Don\'t forget your camera to capture the amazing moments!'
    },
    {
      id: 1,
      question: 'What happens if the weather is bad?',
      answer: 'Safety is our top priority. If weather conditions are not suitable for safe boating, we will contact you to reschedule your tour or provide a full refund. We monitor weather conditions closely and make decisions based on wind, visibility, and sea conditions.'
    },
    {
      id: 2,
      question: 'Are children allowed on the tours?',
      answer: 'Yes! Children are welcome on most of our tours. We provide child-sized life jackets and have family-friendly activities. Children under 3 years old tour for free, and we offer discounted rates for children 3-12 years old. Some specialty tours may have age restrictions.'
    },
    {
      id: 3,
      question: 'How far in advance should I book?',
      answer: 'We recommend booking at least 24-48 hours in advance, especially during peak season (summer months and holidays). However, same-day bookings are often available. Book early to secure your preferred date and time!'
    },
    {
      id: 4,
      question: 'Do you provide food and drinks?',
      answer: 'Most of our tours include complimentary refreshments such as water, soft drinks, and light snacks. Our dinner cruises include full meals, and our fishing charters provide lunch. Specific inclusions are listed for each tour type.'
    },
    {
      id: 5,
      question: 'What if I get seasick?',
      answer: 'Our boats are equipped with stabilizers to minimize motion. We recommend taking motion sickness medication 30 minutes before departure if you\'re prone to seasickness. Our experienced crew can also recommend the best spots on the boat for those sensitive to motion.'
    },
    {
      id: 6,
      question: 'Can I bring my own food and drinks?',
      answer: 'Outside food and non-alcoholic beverages are welcome on most tours. However, alcoholic beverages are not permitted for safety reasons - we provide a selection of beer and wine for purchase on applicable tours. Please check your specific tour details.'
    },
    {
      id: 7,
      question: 'Is there a bathroom on board?',
      answer: 'Yes, all of our boats are equipped with clean, modern restroom facilities. Larger vessels have multiple facilities to ensure comfort during your tour.'
    },
    {
      id: 8,
      question: 'What\'s your cancellation policy?',
      answer: 'You can cancel up to 24 hours before your tour for a full refund. Cancellations within 24 hours are subject to a 50% fee, except in cases of weather cancellation by us. No-shows are non-refundable.'
    },
    {
      id: 9,
      question: 'Are your boats wheelchair accessible?',
      answer: 'Several of our larger vessels are wheelchair accessible with ramps and accessible restrooms. Please let us know about any accessibility needs when booking so we can ensure you have the best possible experience.'
    },
    {
      id: 10,
      question: 'Do you offer private charters?',
      answer: 'Yes! We offer private charters for special occasions, corporate events, and groups. Private charters can be customized with specific routes, catering, and activities. Contact us for pricing and availability.'
    },
    {
      id: 11,
      question: 'What wildlife might we see?',
      answer: 'Depending on the season and tour, you might see dolphins, whales, sea lions, various seabirds, and sometimes even orcas! While we can\'t guarantee wildlife sightings, our experienced captains know the best spots and times for wildlife viewing.'
    }
  ];

  const toggleItem = (id: number) => {
    const newOpenItems = new Set(openItems);
    if (newOpenItems.has(id)) {
      newOpenItems.delete(id);
    } else {
      newOpenItems.add(id);
    }
    setOpenItems(newOpenItems);
  };

  const categories = [
    {
      title: 'Booking & Planning',
      items: faqs.filter(faq => [0, 3, 8, 10].includes(faq.id))
    },
    {
      title: 'Safety & Weather',
      items: faqs.filter(faq => [1, 5, 9].includes(faq.id))
    },
    {
      title: 'What to Expect',
      items: faqs.filter(faq => [2, 4, 6, 7, 11].includes(faq.id))
    }
  ];

  return (
    <section className="py-16 sm:py-24 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
            Frequently Asked Questions
          </h2>
          <p className="text-lg sm:text-xl text-gray-600 max-w-3xl mx-auto">
            Got questions? We&apos;ve got answers! Here are the most common questions our guests ask 
            about our boat tours and services.
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-16">
          <div className="bg-white rounded-2xl p-6 text-center">
            <div className="text-3xl font-bold text-blue-600 mb-2">24/7</div>
            <div className="text-gray-600">Customer Support</div>
          </div>
          <div className="bg-white rounded-2xl p-6 text-center">
            <div className="text-3xl font-bold text-blue-600 mb-2">Free</div>
            <div className="text-gray-600">Cancellation 24hrs</div>
          </div>
          <div className="bg-white rounded-2xl p-6 text-center">
            <div className="text-3xl font-bold text-blue-600 mb-2">100%</div>
            <div className="text-gray-600">Safety Record</div>
          </div>
        </div>

        {/* FAQ Categories - Mobile First */}
        <div className="lg:hidden">
          <div className="space-y-4">
            {faqs.map((faq) => (
              <div key={faq.id} className="bg-white rounded-2xl shadow-sm">
                <button
                  className="w-full px-6 py-4 text-left flex justify-between items-center hover:bg-gray-50 rounded-2xl transition-colors duration-200"
                  onClick={() => toggleItem(faq.id)}
                >
                  <span className="font-semibold text-gray-900 pr-4">{faq.question}</span>
                  <svg
                    className={`w-5 h-5 text-gray-500 transition-transform duration-200 flex-shrink-0 ${
                      openItems.has(faq.id) ? 'transform rotate-180' : ''
                    }`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                
                <div
                  className={`overflow-hidden transition-all duration-300 ${
                    openItems.has(faq.id) ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
                  }`}
                >
                  <div className="px-6 pb-4 text-gray-600 leading-relaxed">
                    {faq.answer}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* FAQ Categories - Desktop */}
        <div className="hidden lg:block">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {categories.map((category, categoryIndex) => (
              <div key={categoryIndex} className="space-y-4">
                <h3 className="text-xl font-bold text-gray-900 mb-6 pb-2 border-b-2 border-blue-600">
                  {category.title}
                </h3>
                
                {category.items.map((faq) => (
                  <div key={faq.id} className="bg-white rounded-2xl shadow-sm">
                    <button
                      className="w-full px-6 py-4 text-left flex justify-between items-start hover:bg-gray-50 rounded-2xl transition-colors duration-200"
                      onClick={() => toggleItem(faq.id)}
                    >
                      <span className="font-semibold text-gray-900 pr-4 text-sm leading-tight">
                        {faq.question}
                      </span>
                      <svg
                        className={`w-5 h-5 text-gray-500 transition-transform duration-200 flex-shrink-0 mt-0.5 ${
                          openItems.has(faq.id) ? 'transform rotate-180' : ''
                        }`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>
                    
                    <div
                      className={`overflow-hidden transition-all duration-300 ${
                        openItems.has(faq.id) ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
                      }`}
                    >
                      <div className="px-6 pb-4 text-gray-600 text-sm leading-relaxed">
                        {faq.answer}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Contact Support */}
        <div className="mt-16 bg-gradient-to-r from-blue-600 to-indigo-700 rounded-3xl p-8 sm:p-12 text-center text-white">
          <h3 className="text-2xl sm:text-3xl font-bold mb-4">
            Still Have Questions?
          </h3>
          <p className="text-lg sm:text-xl mb-8 opacity-90">
            Our friendly customer support team is here to help you plan the perfect boat tour experience.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="tel:+1-555-BOAT-FUN"
              className="bg-white text-blue-600 px-8 py-4 rounded-full font-semibold hover:bg-gray-100 transition-colors duration-200 flex items-center justify-center"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
              Call Us Now
            </a>
            
            <a
              href="mailto:support@boatbooking.com"
              className="border-2 border-white text-white px-8 py-4 rounded-full font-semibold hover:bg-white hover:text-blue-600 transition-colors duration-200 flex items-center justify-center"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              Send Email
            </a>
          </div>

          <div className="mt-8 text-sm opacity-75">
            <p>Available 24/7 • Average response time: 15 minutes</p>
          </div>
        </div>
      </div>
    </section>
  );
}