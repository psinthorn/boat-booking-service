'use client';

import { useState } from 'react';
import Image from 'next/image';
import Navigation from '@/components/landing/Navigation';
import Footer from '@/components/landing/Footer';
import { 
  Users, 
  Award, 
  Shield, 
  Heart,
  Star,
  MapPin,
  Phone,
  Mail,
  Calendar,
  Anchor,
  Compass,
  LifeBuoy,
  Trophy,
  Clock,
  CheckCircle,
  Quote
} from 'lucide-react';

interface TeamMember {
  id: string;
  name: string;
  role: string;
  bio: string;
  experience_years: number;
  certifications: string[];
  specialties: string[];
  image_url: string;
  languages: string[];
  fun_fact: string;
}

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: React.ComponentType<any>;
  year: number;
  category: 'Safety' | 'Service' | 'Environmental' | 'Community';
}

interface Value {
  id: string;
  title: string;
  description: string;
  icon: React.ComponentType<any>;
}

const teamMembers: TeamMember[] = [
  {
    id: '1',
    name: 'Captain Marina Rodriguez',
    role: 'Founder & Chief Captain',
    bio: 'With over 15 years of maritime experience, Marina founded our company with a vision to share the beauty of our coastal waters while maintaining the highest safety standards.',
    experience_years: 15,
    certifications: ['USCG Master Captain License', 'First Aid/CPR', 'Marine Safety Instructor'],
    specialties: ['Deep Sea Navigation', 'Wildlife Spotting', 'Marine Safety'],
    image_url: '/images/team/marina-rodriguez.jpg',
    languages: ['English', 'Spanish', 'Portuguese'],
    fun_fact: 'Has spotted over 50 different marine species during tours'
  },
  {
    id: '2',
    name: 'Captain James Chen',
    role: 'Senior Captain & Safety Officer',
    bio: 'Former Coast Guard officer with expertise in maritime safety and emergency response. James ensures every tour meets our strict safety protocols.',
    experience_years: 12,
    certifications: ['USCG Captain License', 'Marine Emergency Response', 'Dive Master'],
    specialties: ['Safety Protocols', 'Emergency Response', 'Deep Sea Fishing'],
    image_url: '/images/team/james-chen.jpg',
    languages: ['English', 'Mandarin'],
    fun_fact: 'Rescued 23 sea turtles during his Coast Guard service'
  },
  {
    id: '3',
    name: 'Sarah Thompson',
    role: 'Marine Biologist & Tour Guide',
    bio: 'PhD in Marine Biology with a passion for education and conservation. Sarah brings fascinating insights about marine ecosystems to every tour.',
    experience_years: 8,
    certifications: ['PhD Marine Biology', 'Certified Naturalist', 'Advanced Open Water Diver'],
    specialties: ['Marine Education', 'Coral Reef Ecology', 'Conservation'],
    image_url: '/images/team/sarah-thompson.jpg',
    languages: ['English', 'French'],
    fun_fact: 'Discovered a new species of coral during her research'
  },
  {
    id: '4',
    name: 'Miguel Santos',
    role: 'Head of Operations',
    bio: 'Ensures smooth daily operations and exceptional guest experiences. Miguel coordinates our fleet and manages all logistical aspects of our tours.',
    experience_years: 10,
    certifications: ['Marine Operations Management', 'Customer Service Excellence'],
    specialties: ['Operations Management', 'Customer Relations', 'Fleet Coordination'],
    image_url: '/images/team/miguel-santos.jpg',
    languages: ['English', 'Spanish', 'Italian'],
    fun_fact: 'Has organized over 5,000 successful tours'
  }
];

const achievements: Achievement[] = [
  {
    id: '1',
    title: 'Perfect Safety Record',
    description: '5+ years with zero accidents, maintaining the highest safety standards in the industry',
    icon: Shield,
    year: 2020,
    category: 'Safety'
  },
  {
    id: '2',
    title: 'Excellence in Tourism Award',
    description: 'Recognized by the State Tourism Board for outstanding service and guest satisfaction',
    icon: Trophy,
    year: 2023,
    category: 'Service'
  },
  {
    id: '3',
    title: 'Marine Conservation Partner',
    description: 'Official partnership with marine conservation organizations for reef protection',
    icon: Heart,
    year: 2022,
    category: 'Environmental'
  },
  {
    id: '4',
    title: 'Community Choice Winner',
    description: 'Voted #1 Boat Tour Company by local community for 3 consecutive years',
    icon: Star,
    year: 2024,
    category: 'Community'
  }
];

const companyValues: Value[] = [
  {
    id: '1',
    title: 'Safety First',
    description: 'We never compromise on safety. Every tour follows strict protocols with certified equipment and experienced crew.',
    icon: Shield
  },
  {
    id: '2',
    title: 'Environmental Stewardship',
    description: 'We are committed to protecting marine ecosystems and educating guests about conservation.',
    icon: Heart
  },
  {
    id: '3',
    title: 'Authentic Experiences',
    description: 'We provide genuine, memorable experiences that connect you with the beauty of marine life.',
    icon: Star
  },
  {
    id: '4',
    title: 'Expert Knowledge',
    description: 'Our certified marine professionals share their expertise to enhance your understanding and enjoyment.',
    icon: Award
  }
];

const milestones = [
  { year: 2019, event: 'Company Founded', description: 'Started with one boat and a dream to share ocean beauty' },
  { year: 2020, event: 'Safety Certification', description: 'Achieved perfect safety record and industry certifications' },
  { year: 2021, event: 'Fleet Expansion', description: 'Added luxury yacht and specialized fishing vessel' },
  { year: 2022, event: 'Conservation Partnership', description: 'Partnered with marine conservation organizations' },
  { year: 2023, event: 'Tourism Excellence', description: 'Received state tourism board recognition' },
  { year: 2024, event: 'Community Leader', description: 'Voted #1 by local community for third consecutive year' }
];

export default function AboutPage() {
  const [activeTab, setActiveTab] = useState<'story' | 'team' | 'values' | 'achievements'>('story');

  return (
    <div className="min-h-screen bg-white">
      <Navigation />
      
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-blue-600 to-teal-600 pt-20 pb-16">
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
                Our Story
              </h1>
              <p className="text-xl md:text-2xl text-blue-100 mb-8">
                Passionate about the ocean, dedicated to your safety, committed to unforgettable experiences
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <button 
                  onClick={() => setActiveTab('team')}
                  className="bg-white text-blue-600 px-8 py-4 rounded-lg font-semibold hover:bg-blue-50 transition-colors"
                >
                  Meet Our Team
                </button>
                <button 
                  onClick={() => setActiveTab('values')}
                  className="border-2 border-white text-white px-8 py-4 rounded-lg font-semibold hover:bg-white hover:text-blue-600 transition-colors"
                >
                  Our Values
                </button>
              </div>
            </div>
            <div className="relative">
              <div className="aspect-square bg-white/10 rounded-2xl backdrop-blur-sm flex items-center justify-center">
                <div className="text-center text-white">
                  <Anchor className="h-24 w-24 mx-auto mb-4" />
                  <p className="text-lg font-medium">Since 2019</p>
                  <p className="text-sm opacity-90">Serving the Community</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Navigation Tabs */}
      <section className="bg-white border-b border-gray-200 sticky top-16 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex overflow-x-auto">
            {[
              { key: 'story', label: 'Our Story', icon: Compass },
              { key: 'team', label: 'Meet the Team', icon: Users },
              { key: 'values', label: 'Our Values', icon: Heart },
              { key: 'achievements', label: 'Achievements', icon: Trophy }
            ].map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setActiveTab(key as any)}
                className={`flex items-center gap-2 px-6 py-4 border-b-2 font-medium whitespace-nowrap transition-colors ${
                  activeTab === key
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon className="h-5 w-5" />
                {label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Content Sections */}
      <div className="py-16">
        {/* Our Story */}
        {activeTab === 'story' && (
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-16">
              <div>
                <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
                  Born from a Love of the Ocean
                </h2>
                <div className="prose prose-lg text-gray-600">
                  <p>
                    Our journey began in 2019 when Captain Marina Rodriguez, after years of exploring 
                    the world's most beautiful waters, decided to share her passion with others. 
                    What started as a single boat operation has grown into a premier maritime experience company.
                  </p>
                  <p>
                    We believe that the ocean has the power to inspire, heal, and connect us with nature 
                    in ways nothing else can. Every tour we offer is designed to create that magical 
                    connection while maintaining the highest standards of safety and environmental responsibility.
                  </p>
                  <p>
                    Today, we're proud to be a trusted name in marine tourism, having welcomed thousands 
                    of guests aboard our vessels and introduced them to the wonders beneath the waves.
                  </p>
                </div>
              </div>
              <div className="relative">
                <div className="aspect-[4/3] bg-gradient-to-br from-blue-400 to-teal-500 rounded-2xl flex items-center justify-center">
                  <div className="text-white text-center">
                    <Anchor className="h-16 w-16 mx-auto mb-4" />
                    <p className="text-lg font-semibold">Our Founder's Vision</p>
                    <p className="text-sm opacity-90">Connecting People with the Ocean</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Mission & Vision */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
              <div className="bg-blue-50 p-8 rounded-2xl">
                <div className="text-blue-600 mb-4">
                  <Compass className="h-12 w-12" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">Our Mission</h3>
                <p className="text-gray-700">
                  To provide safe, educational, and unforgettable maritime experiences that 
                  foster a deeper appreciation for marine ecosystems while supporting 
                  conservation efforts and local communities.
                </p>
              </div>
              <div className="bg-teal-50 p-8 rounded-2xl">
                <div className="text-teal-600 mb-4">
                  <Star className="h-12 w-12" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">Our Vision</h3>
                <p className="text-gray-700">
                  To be the leading sustainable marine tourism company, inspiring ocean 
                  conservation through exceptional experiences and becoming a model for 
                  responsible tourism practices worldwide.
                </p>
              </div>
            </div>

            {/* Timeline */}
            <div>
              <h3 className="text-3xl font-bold text-gray-900 text-center mb-12">Our Journey</h3>
              <div className="relative">
                <div className="absolute left-1/2 transform -translate-x-1/2 w-1 bg-blue-200 h-full"></div>
                {milestones.map((milestone, index) => (
                  <div key={index} className={`relative flex items-center mb-12 ${
                    index % 2 === 0 ? 'lg:flex-row' : 'lg:flex-row-reverse'
                  }`}>
                    <div className={`w-full lg:w-1/2 ${index % 2 === 0 ? 'lg:pr-12' : 'lg:pl-12'}`}>
                      <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="bg-blue-600 text-white px-3 py-1 rounded-full text-sm font-bold">
                            {milestone.year}
                          </span>
                          <h4 className="text-xl font-bold text-gray-900">{milestone.event}</h4>
                        </div>
                        <p className="text-gray-600">{milestone.description}</p>
                      </div>
                    </div>
                    <div className="absolute left-1/2 transform -translate-x-1/2 w-4 h-4 bg-blue-600 rounded-full border-4 border-white shadow-lg"></div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Team Section */}
        {activeTab === 'team' && (
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
                Meet Our Expert Team
              </h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                Our passionate crew brings decades of combined maritime experience, 
                ensuring your safety and creating unforgettable memories
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              {teamMembers.map((member) => (
                <div key={member.id} className="bg-white rounded-2xl shadow-xl overflow-hidden">
                  <div className="relative">
                    <div className="aspect-[4/3] bg-gradient-to-br from-blue-400 to-teal-500 flex items-center justify-center">
                      <div className="text-white text-center">
                        <Users className="h-16 w-16 mx-auto mb-4" />
                        <p className="font-semibold">{member.name}</p>
                      </div>
                    </div>
                    <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full">
                      <span className="text-sm font-medium text-gray-800">
                        {member.experience_years} years experience
                      </span>
                    </div>
                  </div>

                  <div className="p-8">
                    <div className="mb-4">
                      <h3 className="text-2xl font-bold text-gray-900">{member.name}</h3>
                      <p className="text-lg text-blue-600 font-medium">{member.role}</p>
                    </div>

                    <p className="text-gray-600 mb-6">{member.bio}</p>

                    {/* Certifications */}
                    <div className="mb-6">
                      <h4 className="font-semibold text-gray-900 mb-2">Certifications</h4>
                      <div className="flex flex-wrap gap-2">
                        {member.certifications.map((cert, index) => (
                          <span 
                            key={index}
                            className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm"
                          >
                            {cert}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Specialties */}
                    <div className="mb-6">
                      <h4 className="font-semibold text-gray-900 mb-2">Specialties</h4>
                      <div className="grid grid-cols-1 gap-2">
                        {member.specialties.map((specialty, index) => (
                          <div key={index} className="flex items-center gap-2">
                            <CheckCircle className="h-4 w-4 text-green-600" />
                            <span className="text-gray-700">{specialty}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Languages */}
                    <div className="mb-6">
                      <h4 className="font-semibold text-gray-900 mb-2">Languages</h4>
                      <p className="text-gray-600">{member.languages.join(', ')}</p>
                    </div>

                    {/* Fun Fact */}
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <div className="flex items-start gap-3">
                        <Quote className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                        <div>
                          <h4 className="font-semibold text-gray-900 mb-1">Fun Fact</h4>
                          <p className="text-gray-600 text-sm italic">{member.fun_fact}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Join Our Team CTA */}
            <div className="mt-16 bg-blue-50 p-8 rounded-2xl text-center">
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Join Our Crew</h3>
              <p className="text-gray-600 mb-6">
                Are you passionate about the ocean and creating amazing experiences? 
                We're always looking for talented individuals to join our team.
              </p>
              <button className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors">
                View Career Opportunities
              </button>
            </div>
          </section>
        )}

        {/* Values Section */}
        {activeTab === 'values' && (
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
                Our Core Values
              </h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                These principles guide every decision we make and every experience we create
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-16">
              {companyValues.map((value) => {
                const Icon = value.icon;
                return (
                  <div key={value.id} className="group">
                    <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100 hover:shadow-xl transition-all group-hover:-translate-y-1">
                      <div className="text-blue-600 mb-6 group-hover:scale-110 transition-transform">
                        <Icon className="h-16 w-16" />
                      </div>
                      <h3 className="text-2xl font-bold text-gray-900 mb-4">{value.title}</h3>
                      <p className="text-gray-600 text-lg leading-relaxed">{value.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Sustainability Commitment */}
            <div className="bg-green-50 p-8 rounded-2xl mb-16">
              <div className="max-w-4xl mx-auto text-center">
                <Heart className="h-16 w-16 text-green-600 mx-auto mb-6" />
                <h3 className="text-3xl font-bold text-gray-900 mb-6">
                  Our Environmental Commitment
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Ocean Conservation</h4>
                    <p className="text-gray-700">
                      We donate 5% of profits to marine conservation organizations and 
                      actively participate in coral reef protection programs.
                    </p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Sustainable Practices</h4>
                    <p className="text-gray-700">
                      Our boats use eco-friendly engines, and we maintain strict 
                      no-touch policies for marine wildlife and coral reefs.
                    </p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Education Focus</h4>
                    <p className="text-gray-700">
                      Every tour includes marine education components to raise 
                      awareness about ocean conservation and sustainable tourism.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Safety Standards */}
            <div className="bg-blue-50 p-8 rounded-2xl">
              <div className="max-w-4xl mx-auto text-center">
                <Shield className="h-16 w-16 text-blue-600 mx-auto mb-6" />
                <h3 className="text-3xl font-bold text-gray-900 mb-6">
                  Uncompromising Safety Standards
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 text-left">
                  <div className="flex items-start gap-3">
                    <LifeBuoy className="h-8 w-8 text-blue-600 flex-shrink-0 mt-1" />
                    <div>
                      <h4 className="font-semibold text-gray-900">Equipment</h4>
                      <p className="text-gray-700 text-sm">Coast Guard approved safety equipment on every vessel</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Award className="h-8 w-8 text-blue-600 flex-shrink-0 mt-1" />
                    <div>
                      <h4 className="font-semibold text-gray-900">Certification</h4>
                      <p className="text-gray-700 text-sm">All captains hold valid USCG licenses and certifications</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle className="h-8 w-8 text-blue-600 flex-shrink-0 mt-1" />
                    <div>
                      <h4 className="font-semibold text-gray-900">Inspections</h4>
                      <p className="text-gray-700 text-sm">Regular vessel inspections and maintenance schedules</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Clock className="h-8 w-8 text-blue-600 flex-shrink-0 mt-1" />
                    <div>
                      <h4 className="font-semibold text-gray-900">Training</h4>
                      <p className="text-gray-700 text-sm">Ongoing crew training and emergency response drills</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Achievements Section */}
        {activeTab === 'achievements' && (
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
                Recognition & Achievements
              </h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                We're proud of the recognition we've received for our commitment to 
                excellence, safety, and environmental stewardship
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
              {achievements.map((achievement) => {
                const Icon = achievement.icon;
                const categoryColors = {
                  Safety: 'bg-red-50 text-red-600 border-red-200',
                  Service: 'bg-blue-50 text-blue-600 border-blue-200',
                  Environmental: 'bg-green-50 text-green-600 border-green-200',
                  Community: 'bg-purple-50 text-purple-600 border-purple-200'
                };
                
                return (
                  <div key={achievement.id} className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100 hover:shadow-xl transition-all">
                    <div className="flex items-start gap-4">
                      <div className={`p-3 rounded-xl ${categoryColors[achievement.category]}`}>
                        <Icon className="h-8 w-8" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-xl font-bold text-gray-900">{achievement.title}</h3>
                          <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded text-sm font-medium">
                            {achievement.year}
                          </span>
                        </div>
                        <p className="text-gray-600 mb-3">{achievement.description}</p>
                        <div className={`inline-block px-3 py-1 rounded-full text-sm font-medium border ${categoryColors[achievement.category]}`}>
                          {achievement.category}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Statistics */}
            <div className="bg-gradient-to-r from-blue-600 to-teal-600 p-8 rounded-2xl text-white">
              <h3 className="text-3xl font-bold text-center mb-12">By the Numbers</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                <div className="text-center">
                  <div className="text-4xl md:text-5xl font-bold mb-2">5,000+</div>
                  <div className="text-blue-100">Happy Guests</div>
                </div>
                <div className="text-center">
                  <div className="text-4xl md:text-5xl font-bold mb-2">5+</div>
                  <div className="text-blue-100">Years of Excellence</div>
                </div>
                <div className="text-center">
                  <div className="text-4xl md:text-5xl font-bold mb-2">100%</div>
                  <div className="text-blue-100">Safety Record</div>
                </div>
                <div className="text-center">
                  <div className="text-4xl md:text-5xl font-bold mb-2">4.9/5</div>
                  <div className="text-blue-100">Average Rating</div>
                </div>
              </div>
            </div>

            {/* Certifications */}
            <div className="mt-16 text-center">
              <h3 className="text-2xl font-bold text-gray-900 mb-8">Certifications & Partnerships</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                {[
                  'USCG Certified',
                  'Marine Safety Council',
                  'Tourism Excellence',
                  'Environmental Alliance'
                ].map((cert, index) => (
                  <div key={index} className="bg-gray-50 p-6 rounded-lg">
                    <Award className="h-12 w-12 text-blue-600 mx-auto mb-3" />
                    <p className="font-semibold text-gray-900">{cert}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
      </div>

      {/* Contact CTA */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
            Ready to Experience the Difference?
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            Join thousands of satisfied guests who have discovered the magic of our waters
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="bg-blue-600 text-white px-8 py-4 rounded-lg font-semibold hover:bg-blue-700 transition-colors">
              Book Your Adventure
            </button>
            <button className="border-2 border-gray-300 text-gray-700 px-8 py-4 rounded-lg font-semibold hover:border-gray-400 transition-colors">
              Contact Us
            </button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}