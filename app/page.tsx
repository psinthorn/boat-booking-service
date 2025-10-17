import Navigation from '@/components/landing/Navigation';
import Hero from '@/components/landing/Hero';
import TourTypes from '@/components/landing/TourTypes';
import TourExperience from '@/components/landing/TourExperience';
import Features from '@/components/landing/Features';
import Testimonials from '@/components/landing/Testimonials';
import Gallery from '@/components/landing/Gallery';
import FAQ from '@/components/landing/FAQ';
import Contact from '@/components/landing/Contact';
import CTASection from '@/components/landing/CTASection';
import Footer from '@/components/landing/Footer';
import { enhancedTourService } from '@/lib/services/enhancedTourService';

// Get tour data for the landing page
async function getTourData() {
  try {
    // Get tour categories and featured tour items
    const tourCategories = await enhancedTourService.getFeaturedCategories();
    const featuredTours = await enhancedTourService.getFeaturedTourItems();
    const upcomingSchedules = await enhancedTourService.getUpcomingSchedules(6);

    // Format tour types for backward compatibility with existing components
    const tourTypes = featuredTours.map(tour => ({
      id: tour.id,
      name: tour.name,
      description: tour.short_description,
      base_price: tour.base_price,
      duration_minutes: tour.duration_minutes,
      max_capacity: tour.max_capacity,
      is_active: tour.is_active
    }));

    // Format upcoming tours for Hero component
    const upcomingTours = upcomingSchedules.map(schedule => ({
      id: schedule.id,
      tour_name: (schedule as any).tour_name,
      description: (schedule as any).short_description || '',
      boat_name: (schedule as any).boat_name,
      departure_date: new Date(schedule.departure_datetime).toISOString().split('T')[0],
      departure_time: new Date(schedule.departure_datetime).toLocaleTimeString(),
      price_per_seat: schedule.price_per_person,
      available_seats: schedule.available_spots,
      is_recurring: (schedule as any).is_recurring || false
    }));

    return {
      tourTypes,
      upcomingTours,
      tourCategories
    };
  } catch (error) {
    console.error('Failed to fetch tour data:', error);
    return {
      tourTypes: [],
      upcomingTours: [],
      tourCategories: []
    };
  }
}

export default async function LandingPage() {
  const { tourTypes, upcomingTours } = await getTourData();

  return (
    <main className="min-h-screen">
      {/* Navigation */}
      <Navigation />
      
      {/* Hero Section with Image Carousel */}
      <section id="home">
        <Hero upcomingTours={upcomingTours} />
      </section>
      
      {/* Tour Types Section */}
      <section id="tours">
        <TourExperience tourTypes={tourTypes} upcomingTours={upcomingTours} />
      </section>

      {/* Features Section */}
      <section id="about">
        <Features />
      </section>

      {/* Gallery Section */}
      <section id="gallery">
        <Gallery />
      </section>

      {/* Testimonials Section */}
      <Testimonials />

      {/* FAQ Section */}
      <FAQ />

      {/* Contact Section */}
      <section id="contact">
        <Contact />
      </section>

      {/* CTA Section */}
      <CTASection />

      {/* Footer */}
      <Footer />
    </main>
  );
}
