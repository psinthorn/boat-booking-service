'use client';

import { useState } from 'react';
import Navigation from '@/components/landing/Navigation';
import Footer from '@/components/landing/Footer';
import WeatherWidget from '@/components/weather/WeatherWidget';
import { 
  Phone, 
  Mail, 
  MapPin, 
  Clock,
  MessageCircle,
  Send,
  CheckCircle,
  AlertCircle,
  Calendar,
  Users,
  Anchor,
  LifeBuoy,
  CreditCard,
  Info
} from 'lucide-react';

interface ContactMethod {
  id: string;
  type: 'phone' | 'email' | 'location' | 'hours';
  title: string;
  description: string;
  primary: string;
  secondary?: string;
  icon: React.ComponentType<any>;
  action?: () => void;
}

interface FAQ {
  id: string;
  question: string;
  answer: string;
  category: 'Booking' | 'Safety' | 'What to Expect' | 'Payment' | 'Weather';
}

const contactMethods: ContactMethod[] = [
  {
    id: '1',
    type: 'phone',
    title: 'Call Us',
    description: 'Speak directly with our booking specialists',
    primary: '+1 (555) 123-BOAT',
    secondary: 'Mon-Sun: 6:00 AM - 8:00 PM',
    icon: Phone,
    action: () => window.open('tel:+15551232628')
  },
  {
    id: '2',
    type: 'email',
    title: 'Email Us',
    description: 'Send us a message anytime',
    primary: 'info@boatbooking.com',
    secondary: 'We respond within 2 hours',
    icon: Mail,
    action: () => window.open('mailto:info@boatbooking.com')
  },
  {
    id: '3',
    type: 'location',
    title: 'Visit Our Marina',
    description: 'Marina Bay, Dock 3',
    primary: '123 Harbor Drive',
    secondary: 'Paradise Bay, FL 33101',
    icon: MapPin,
    action: () => window.open('https://maps.google.com/?q=Marina+Bay+Dock+3')
  },
  {
    id: '4',
    type: 'hours',
    title: 'Business Hours',
    description: 'When you can reach us',
    primary: 'Mon-Sun: 6:00 AM - 8:00 PM',
    secondary: 'Extended hours during peak season',
    icon: Clock
  }
];

const faqs: FAQ[] = [
  {
    id: '1',
    question: 'How do I make a reservation?',
    answer: 'You can book online through our website, call us at +1 (555) 123-BOAT, or visit our marina office. We recommend booking at least 24-48 hours in advance, especially during peak season.',
    category: 'Booking'
  },
  {
    id: '2',
    question: 'What should I bring on the tour?',
    answer: 'We recommend bringing sunscreen, a hat, comfortable clothes, and a light jacket for evening tours. We provide all safety equipment, snorkeling gear, and refreshments. Cameras are welcome!',
    category: 'What to Expect'
  },
  {
    id: '3',
    question: 'Are your tours safe for children?',
    answer: 'Yes! Children of all ages are welcome. We provide properly sized life jackets and our crew is trained in family safety. Children under 12 receive a 25% discount.',
    category: 'Safety'
  },
  {
    id: '4',
    question: 'What happens if weather conditions are poor?',
    answer: 'Safety is our top priority. If weather conditions are unsafe, we will reschedule your tour at no extra charge or provide a full refund. We monitor weather closely and will contact you in advance if changes are needed.',
    category: 'Weather'
  },
  {
    id: '5',
    question: 'What payment methods do you accept?',
    answer: 'We accept all major credit cards (Visa, MasterCard, American Express), PayPal, and cash. A 20% deposit is required to secure your booking, with the balance due on the day of the tour.',
    category: 'Payment'
  },
  {
    id: '6',
    question: 'Can I cancel or reschedule my booking?',
    answer: 'You can cancel or reschedule up to 24 hours before your tour for a full refund. Cancellations within 24 hours are subject to a 50% charge, except in cases of severe weather or emergency.',
    category: 'Booking'
  },
  {
    id: '7',
    question: 'Do you accommodate dietary restrictions or special needs?',
    answer: 'Absolutely! Please let us know about any dietary restrictions, mobility needs, or special accommodations when booking. We\'ll do our best to ensure everyone has a great experience.',
    category: 'What to Expect'
  },
  {
    id: '8',
    question: 'Are life jackets provided?',
    answer: 'Yes, we provide Coast Guard approved life jackets in all sizes, from infant to adult XXL. Wearing life jackets is mandatory during certain activities and always available upon request.',
    category: 'Safety'
  }
];

export default function ContactPage() {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    tourInterest: '',
    preferredDate: '',
    groupSize: '',
    message: '',
    contactPreference: 'email'
  });

  const [formStatus, setFormStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [expandedFAQ, setExpandedFAQ] = useState<string | null>(null);
  const [selectedFAQCategory, setSelectedFAQCategory] = useState<string>('All');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear field error when user starts typing
    if (formErrors[name]) {
      setFormErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormStatus('loading');
    
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (result.success) {
        setFormStatus('success');
        setFormErrors({});
        // Reset form after success
        setTimeout(() => {
          setFormData({
            firstName: '',
            lastName: '',
            email: '',
            phone: '',
            tourInterest: '',
            preferredDate: '',
            groupSize: '',
            message: '',
            contactPreference: 'email'
          });
          setFormStatus('idle');
        }, 3000);
      } else {
        console.error('Form submission failed:', result);
        
        // Handle validation errors
        if (result.details && Array.isArray(result.details)) {
          const errors: Record<string, string> = {};
          result.details.forEach((detail: any) => {
            errors[detail.field] = detail.message;
          });
          setFormErrors(errors);
        }
        
        setFormStatus('error');
        // Reset error status after 5 seconds
        setTimeout(() => {
          setFormStatus('idle');
        }, 5000);
      }
    } catch (error) {
      console.error('Form submission error:', error);
      setFormStatus('error');
      // Reset error status after 5 seconds
      setTimeout(() => {
        setFormStatus('idle');
      }, 5000);
    }
  };

  const faqCategories = ['All', 'Booking', 'Safety', 'What to Expect', 'Payment', 'Weather'];
  
  const filteredFAQs = selectedFAQCategory === 'All' 
    ? faqs 
    : faqs.filter(faq => faq.category === selectedFAQCategory);

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Booking': return Calendar;
      case 'Safety': return LifeBuoy;
      case 'What to Expect': return Users;
      case 'Payment': return CreditCard;
      case 'Weather': return AlertCircle;
      default: return Info;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-blue-600 to-teal-600 pt-20 pb-16">
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
            Get in Touch
          </h1>
          <p className="text-xl md:text-2xl text-blue-100 mb-8">
            Ready to embark on your next adventure? We're here to help plan the perfect experience
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a 
              href="tel:+15551232628"
              className="bg-white text-blue-600 px-8 py-4 rounded-lg font-semibold hover:bg-blue-50 transition-colors inline-flex items-center gap-2"
            >
              <Phone className="h-5 w-5" />
              Call Now
            </a>
            <a 
              href="#contact-form"
              className="border-2 border-white text-white px-8 py-4 rounded-lg font-semibold hover:bg-white hover:text-blue-600 transition-colors inline-flex items-center gap-2"
            >
              <MessageCircle className="h-5 w-5" />
              Send Message
            </a>
          </div>
        </div>
      </section>

      {/* Contact Methods */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Multiple Ways to Reach Us
            </h2>
            <p className="text-xl text-gray-600">
              Choose the method that works best for you
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {contactMethods.map((method) => {
              const Icon = method.icon;
              return (
                <div 
                  key={method.id} 
                  className={`bg-white p-6 rounded-xl shadow-lg border border-gray-100 hover:shadow-xl transition-all ${
                    method.action ? 'cursor-pointer hover:-translate-y-1' : ''
                  }`}
                  onClick={method.action}
                >
                  <div className="text-blue-600 mb-4">
                    <Icon className="h-12 w-12" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{method.title}</h3>
                  <p className="text-gray-600 mb-3">{method.description}</p>
                  <div className="space-y-1">
                    <div className="font-semibold text-gray-900">{method.primary}</div>
                    {method.secondary && (
                      <div className="text-sm text-gray-500">{method.secondary}</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Contact Form */}
      <section id="contact-form" className="py-16 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Send Us a Message
            </h2>
            <p className="text-xl text-gray-600">
              Fill out the form below and we'll get back to you within 2 hours
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow-xl p-8">
            {formStatus === 'success' ? (
              <div className="text-center py-12">
                <CheckCircle className="h-16 w-16 text-green-600 mx-auto mb-6" />
                <h3 className="text-2xl font-bold text-gray-900 mb-4">Message Sent Successfully!</h3>
                <p className="text-gray-600 mb-6">
                  Thank you for contacting us. We'll get back to you within 2 hours during business hours.
                </p>
                <button 
                  onClick={() => setFormStatus('idle')}
                  className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Send Another Message
                </button>
              </div>
            ) : formStatus === 'error' ? (
              <div className="text-center py-12">
                <AlertCircle className="h-16 w-16 text-red-600 mx-auto mb-6" />
                <h3 className="text-2xl font-bold text-gray-900 mb-4">Oops! Something went wrong</h3>
                <p className="text-gray-600 mb-6">
                  We apologize, but there was an error sending your message. Please try again or contact us directly at +1 (555) 123-BOAT.
                </p>
                <button 
                  onClick={() => setFormStatus('idle')}
                  className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 transition-colors"
                >
                  Try Again
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Name Fields */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 mb-2">
                      First Name *
                    </label>
                    <input
                      type="text"
                      id="firstName"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleInputChange}
                      required
                      className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:border-transparent transition-colors ${
                        formErrors.firstName 
                          ? 'border-red-300 focus:ring-red-500 bg-red-50' 
                          : 'border-gray-300 focus:ring-blue-500'
                      }`}
                      placeholder="Your first name"
                    />
                    {formErrors.firstName && (
                      <p className="mt-1 text-sm text-red-600">{formErrors.firstName}</p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 mb-2">
                      Last Name *
                    </label>
                    <input
                      type="text"
                      id="lastName"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleInputChange}
                      required
                      className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:border-transparent transition-colors ${
                        formErrors.lastName 
                          ? 'border-red-300 focus:ring-red-500 bg-red-50' 
                          : 'border-gray-300 focus:ring-blue-500'
                      }`}
                      placeholder="Your last name"
                    />
                    {formErrors.lastName && (
                      <p className="mt-1 text-sm text-red-600">{formErrors.lastName}</p>
                    )}
                  </div>
                </div>

                {/* Contact Information */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                      className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:border-transparent transition-colors ${
                        formErrors.email 
                          ? 'border-red-300 focus:ring-red-500 bg-red-50' 
                          : 'border-gray-300 focus:ring-blue-500'
                      }`}
                      placeholder="your.email@example.com"
                    />
                    {formErrors.email && (
                      <p className="mt-1 text-sm text-red-600">{formErrors.email}</p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="+1 (555) 123-4567"
                    />
                  </div>
                </div>

                {/* Tour Information */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="tourInterest" className="block text-sm font-medium text-gray-700 mb-2">
                      Tour of Interest
                    </label>
                    <select
                      id="tourInterest"
                      name="tourInterest"
                      value={formData.tourInterest}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">Select a tour</option>
                      <option value="sunset">Sunset Island Adventure</option>
                      <option value="fishing">Deep Sea Fishing Expedition</option>
                      <option value="reef">Coral Reef Discovery</option>
                      <option value="private">Private Luxury Charter</option>
                      <option value="dolphin">Dolphin Watching Safari</option>
                      <option value="island">Adventure Island Hopping</option>
                      <option value="custom">Custom Tour</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="groupSize" className="block text-sm font-medium text-gray-700 mb-2">
                      Group Size
                    </label>
                    <select
                      id="groupSize"
                      name="groupSize"
                      value={formData.groupSize}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">Select group size</option>
                      <option value="1-2">1-2 people</option>
                      <option value="3-4">3-4 people</option>
                      <option value="5-8">5-8 people</option>
                      <option value="9-12">9-12 people</option>
                      <option value="13+">13+ people</option>
                    </select>
                  </div>
                </div>

                {/* Preferred Date */}
                <div>
                  <label htmlFor="preferredDate" className="block text-sm font-medium text-gray-700 mb-2">
                    Preferred Date
                  </label>
                  <input
                    type="date"
                    id="preferredDate"
                    name="preferredDate"
                    value={formData.preferredDate}
                    onChange={handleInputChange}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                {/* Contact Preference */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Preferred Contact Method
                  </label>
                  <div className="flex gap-6">
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="contactPreference"
                        value="email"
                        checked={formData.contactPreference === 'email'}
                        onChange={handleInputChange}
                        className="mr-2 text-blue-600 focus:ring-blue-500"
                      />
                      Email
                    </label>
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="contactPreference"
                        value="phone"
                        checked={formData.contactPreference === 'phone'}
                        onChange={handleInputChange}
                        className="mr-2 text-blue-600 focus:ring-blue-500"
                      />
                      Phone
                    </label>
                  </div>
                </div>

                {/* Message */}
                <div>
                  <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-2">
                    Message *
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    value={formData.message}
                    onChange={handleInputChange}
                    required
                    rows={5}
                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:border-transparent transition-colors ${
                      formErrors.message 
                        ? 'border-red-300 focus:ring-red-500 bg-red-50' 
                        : 'border-gray-300 focus:ring-blue-500'
                    }`}
                    placeholder="Tell us about your ideal tour experience, any special requirements, or questions you have..."
                  />
                  {formErrors.message && (
                    <p className="mt-1 text-sm text-red-600">{formErrors.message}</p>
                  )}
                </div>

                {/* Submit Button */}
                <div className="pt-4">
                  <button
                    type="submit"
                    disabled={formStatus === 'loading'}
                    className="w-full bg-blue-600 text-white px-8 py-4 rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {formStatus === 'loading' ? (
                      <>
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                        Sending Message...
                      </>
                    ) : (
                      <>
                        <Send className="h-5 w-5" />
                        Send Message
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Frequently Asked Questions
            </h2>
            <p className="text-xl text-gray-600">
              Quick answers to common questions about our tours
            </p>
          </div>

          {/* FAQ Categories */}
          <div className="flex flex-wrap gap-3 justify-center mb-8">
            {faqCategories.map((category) => {
              const Icon = getCategoryIcon(category);
              return (
                <button
                  key={category}
                  onClick={() => setSelectedFAQCategory(category)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full font-medium transition-all ${
                    selectedFAQCategory === category
                      ? 'bg-blue-600 text-white shadow-lg'
                      : 'bg-gray-100 text-gray-700 hover:bg-blue-50'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {category}
                </button>
              );
            })}
          </div>

          {/* FAQ Items */}
          <div className="space-y-4">
            {filteredFAQs.map((faq) => {
              const Icon = getCategoryIcon(faq.category);
              return (
                <div key={faq.id} className="border border-gray-200 rounded-lg overflow-hidden">
                  <button
                    onClick={() => setExpandedFAQ(expandedFAQ === faq.id ? null : faq.id)}
                    className="w-full px-6 py-4 text-left flex items-center justify-between hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="h-5 w-5 text-blue-600" />
                      <span className="font-semibold text-gray-900">{faq.question}</span>
                    </div>
                    <div className={`transform transition-transform ${
                      expandedFAQ === faq.id ? 'rotate-180' : ''
                    }`}>
                      <svg className="h-5 w-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </button>
                  {expandedFAQ === faq.id && (
                    <div className="px-6 pb-4">
                      <div className="pl-8 text-gray-600 leading-relaxed">
                        {faq.answer}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Emergency Contact */}
      <section className="py-12 bg-red-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <AlertCircle className="h-16 w-16 text-red-600 mx-auto mb-6" />
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">
            Emergency Contact
          </h2>
          <p className="text-gray-600 mb-6">
            If you're experiencing an emergency while on one of our tours, please contact us immediately
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a 
              href="tel:+15551239999"
              className="bg-red-600 text-white px-8 py-4 rounded-lg font-semibold hover:bg-red-700 transition-colors inline-flex items-center gap-2"
            >
              <Phone className="h-5 w-5" />
              Emergency: +1 (555) 123-9999
            </a>
            <a 
              href="tel:911"
              className="border-2 border-red-600 text-red-600 px-8 py-4 rounded-lg font-semibold hover:bg-red-600 hover:text-white transition-colors inline-flex items-center gap-2"
            >
              <AlertCircle className="h-5 w-5" />
              Coast Guard: 911
            </a>
          </div>
        </div>
      </section>

      {/* Current Conditions Section */}
      <section className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Current Conditions
            </h2>
            <p className="text-xl text-gray-600">
              Check today's marine weather and tour conditions
            </p>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <div className="lg:col-span-3">
              <WeatherWidget 
                showForecast={true}
                showMarineConditions={true}
                showTourSuitability={true}
              />
            </div>
            <div className="space-y-6">
              {/* Best Times to Visit */}
              <div className="bg-blue-50 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-blue-900 mb-4">
                  Best Times to Visit
                </h3>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-blue-700 font-medium">Morning Tours:</span>
                    <span className="text-blue-600">7:00 AM - 11:00 AM</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-blue-700 font-medium">Afternoon Tours:</span>
                    <span className="text-blue-600">1:00 PM - 5:00 PM</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-blue-700 font-medium">Sunset Tours:</span>
                    <span className="text-blue-600">6:00 PM - 8:00 PM</span>
                  </div>
                </div>
              </div>
              
              {/* Weather Alerts */}
              <div className="bg-yellow-50 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-yellow-900 mb-4">
                  Weather Notices
                </h3>
                <div className="text-sm text-yellow-800">
                  <p className="mb-2">
                    • Tours operate in most weather conditions
                  </p>
                  <p className="mb-2">
                    • We monitor conditions continuously
                  </p>
                  <p>
                    • Rescheduling available for severe weather
                  </p>
                </div>
              </div>
              
              {/* Contact for Weather Questions */}
              <div className="bg-gray-50 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Weather Questions?
                </h3>
                <p className="text-sm text-gray-600 mb-4">
                  Not sure if conditions are right for your tour? Give us a call!
                </p>
                <a 
                  href="tel:+15551232628"
                  className="w-full bg-blue-600 text-white px-4 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors text-center block"
                >
                  Call for Conditions
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Map Section */}
      <section className="py-16 bg-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Find Us at the Marina
            </h2>
            <p className="text-xl text-gray-600">
              Visit us at Marina Bay for in-person booking and tour information
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-2">
              {/* Map Placeholder */}
              <div className="h-64 lg:h-96 bg-gradient-to-br from-blue-400 to-teal-500 flex items-center justify-center">
                <div className="text-white text-center">
                  <MapPin className="h-16 w-16 mx-auto mb-4" />
                  <p className="text-lg font-semibold">Interactive Map</p>
                  <p className="text-sm opacity-90">Marina Bay, Dock 3</p>
                </div>
              </div>

              {/* Location Details */}
              <div className="p-8">
                <h3 className="text-2xl font-bold text-gray-900 mb-6">Marina Location</h3>
                <div className="space-y-6">
                  <div className="flex items-start gap-4">
                    <MapPin className="h-6 w-6 text-blue-600 mt-1" />
                    <div>
                      <h4 className="font-semibold text-gray-900">Address</h4>
                      <p className="text-gray-600">
                        123 Harbor Drive<br />
                        Paradise Bay, FL 33101
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <Anchor className="h-6 w-6 text-blue-600 mt-1" />
                    <div>
                      <h4 className="font-semibold text-gray-900">Dock Information</h4>
                      <p className="text-gray-600">
                        Marina Bay, Dock 3<br />
                        Look for our blue and white boats
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <Clock className="h-6 w-6 text-blue-600 mt-1" />
                    <div>
                      <h4 className="font-semibold text-gray-900">Office Hours</h4>
                      <p className="text-gray-600">
                        Mon-Sun: 6:00 AM - 8:00 PM<br />
                        Extended hours during peak season
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-8 p-4 bg-blue-50 rounded-lg">
                  <h4 className="font-semibold text-blue-900 mb-2">Parking & Amenities</h4>
                  <ul className="text-sm text-blue-800 space-y-1">
                    <li>• Free parking available</li>
                    <li>• Restrooms and shower facilities</li>
                    <li>• Snack bar and gift shop</li>
                    <li>• Wheelchair accessible</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}