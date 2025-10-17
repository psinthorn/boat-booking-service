'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { Calendar, Clock, Users, Ship, MapPin, CreditCard } from 'lucide-react';

interface TourType {
  id: number;
  name: string;
  description: string;
  base_price: number;
  duration_minutes: number;
  max_capacity: number;
}

interface Boat {
  id: number;
  name: string;
  type: string;
  capacity: number;
  description: string;
  amenities: string;
}

interface TourSchedule {
  id: number;
  tour_type_id: number;
  boat_id: number;
  departure_time: string;
  return_time: string;
  available_spots: number;
  price_per_person: number;
  status: string;
  tour_type_name?: string;
  boat_name?: string;
}

export default function BookingPage() {
  const searchParams = useSearchParams();
  const tourTypeParam = searchParams.get('tour_type');
  
  const [tourTypes, setTourTypes] = useState<TourType[]>([]);
  const [boats, setBoats] = useState<Boat[]>([]);
  const [schedules, setSchedules] = useState<TourSchedule[]>([]);
  const [filteredSchedules, setFilteredSchedules] = useState<TourSchedule[]>([]);
  const [selectedTourType, setSelectedTourType] = useState<number | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedSchedule, setSelectedSchedule] = useState<TourSchedule | null>(null);
  const [loading, setLoading] = useState(true);
  const [bookingForm, setBookingForm] = useState({
    customer_name: '',
    customer_email: '',
    customer_phone: '',
    number_of_guests: 1,
    special_requests: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingResult, setBookingResult] = useState<any>(null);

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    // Handle tour_type parameter from URL
    if (tourTypeParam && tourTypes.length > 0) {
      const tourTypeId = parseInt(tourTypeParam);
      setSelectedTourType(tourTypeId);
    }
    // Apply filters whenever dependencies change
    if (schedules.length > 0) {
      applyFilters();
    }
  }, [tourTypeParam, tourTypes, schedules, selectedTourType, selectedDate]);

  const applyFilters = () => {
    let filtered = [...schedules];
    
    // Filter by tour type
    if (selectedTourType && selectedTourType !== 0) {
      filtered = filtered.filter(schedule => schedule.tour_type_id === selectedTourType);
    }
    
    // Filter by selected date
    if (selectedDate) {
      filtered = filtered.filter(schedule => {
        // Handle different date formats from API
        let scheduleDate;
        try {
          const departureTime = schedule.departure_time;
          // Parse the date regardless of format (with or without timezone)
          const parsedDate = new Date(departureTime);
          
          // Extract date in local timezone to match the date picker format
          const year = parsedDate.getFullYear();
          const month = String(parsedDate.getMonth() + 1).padStart(2, '0');
          const day = String(parsedDate.getDate()).padStart(2, '0');
          scheduleDate = `${year}-${month}-${day}`;
        } catch (error) {
          console.error('Error parsing schedule date:', schedule.departure_time, error);
          return false;
        }
        
        return scheduleDate === selectedDate;
      });
    }
    
    setFilteredSchedules(filtered);
  };

  const handleTourTypeChange = (tourTypeId: number) => {
    setSelectedTourType(tourTypeId);
    setSelectedSchedule(null);
  };

  const handleDateChange = (date: string) => {
    setSelectedDate(date);
    setSelectedSchedule(null);
  };

  const fetchData = async () => {
    try {
      const [tourTypesRes, boatsRes, schedulesRes] = await Promise.all([
        fetch('/api/tour-types'),
        fetch('/api/boats?includeRates=true'),
        fetch('/api/schedules?includeRecurring=true')
      ]);

      const [tourTypesData, boatsData, schedulesData] = await Promise.all([
        tourTypesRes.json(),
        boatsRes.json(),
        schedulesRes.json()
      ]);

      setTourTypes(tourTypesData.data || []);
      setBoats(boatsData.data || []);
      const schedulesArray = schedulesData.data || [];
      setSchedules(schedulesArray);
      // Initialize filtered schedules with all schedules if no filters are applied
      if (!selectedTourType && !selectedDate) {
        setFilteredSchedules(schedulesArray);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleScheduleSelect = (schedule: TourSchedule) => {
    setSelectedSchedule(schedule);
    setBookingResult(null);
  };

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSchedule) return;

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          tour_schedule_id: selectedSchedule.id,
          ...bookingForm
        })
      });

      const result = await response.json();
      
      if (result.success) {
        setBookingResult(result.data);
        setBookingForm({
          customer_name: '',
          customer_email: '',
          customer_phone: '',
          number_of_guests: 1,
          special_requests: ''
        });
      } else {
        alert(result.error || 'Failed to create booking');
      }
    } catch (error) {
      console.error('Error creating booking:', error);
      alert('Failed to create booking. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDateTime = (dateTimeStr: string) => {
    return new Date(dateTimeStr).toLocaleString();
  };

  const formatDate = (dateTimeStr: string) => {
    return new Date(dateTimeStr).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatTime = (dateTimeStr: string) => {
    return new Date(dateTimeStr).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Book Your Tour</h1>
          <p className="text-xl text-gray-600">Choose from our available tours and boats</p>
          
          {/* Pre-selected Tour Type Banner */}
          {tourTypeParam && selectedTourType && tourTypes.length > 0 && (
            <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4 max-w-2xl mx-auto">
              <p className="text-blue-800">
                <span className="font-medium">Tour Type Selected:</span>{' '}
                {tourTypes.find(t => t.id === selectedTourType)?.name}
              </p>
              <p className="text-sm text-blue-600 mt-1">
                Showing tours for this type. Use the filter to see all tours.
              </p>
            </div>
          )}
        </div>

        {bookingResult ? (
          <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-lg p-8">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Booking Confirmed!</h2>
              <p className="text-gray-600">Booking Reference: {bookingResult.booking_reference}</p>
            </div>

            <div className="border-t border-gray-200 pt-6">
              <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <dt className="font-medium text-gray-900">Customer</dt>
                  <dd className="text-gray-700">{bookingResult.customer_details.name}</dd>
                  <dd className="text-gray-700">{bookingResult.customer_details.email}</dd>
                </div>
                <div>
                  <dt className="font-medium text-gray-900">Tour Details</dt>
                  <dd className="text-gray-700">{bookingResult.tour_details.tour_name}</dd>
                  <dd className="text-gray-700">Boat: {bookingResult.tour_details.boat_name}</dd>
                </div>
                <div>
                  <dt className="font-medium text-gray-900">Schedule</dt>
                  <dd className="text-gray-700">Departure: {formatDateTime(bookingResult.tour_details.departure_time)}</dd>
                  <dd className="text-gray-700">Return: {formatDateTime(bookingResult.tour_details.return_time)}</dd>
                </div>
                <div>
                  <dt className="font-medium text-gray-900">Booking Summary</dt>
                  <dd className="text-gray-700">Guests: {bookingResult.number_of_guests}</dd>
                  <dd className="text-gray-700 font-semibold">Total: ฿{bookingResult.total_amount.toLocaleString()}</dd>
                </div>
              </dl>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-6">
              <h3 className="font-medium text-blue-900 mb-2">Next Steps</h3>
              <p className="text-blue-700 text-sm mb-3">{bookingResult.payment_instructions.message}</p>
              <button 
                onClick={() => window.location.href = `/booking/pay/${bookingResult.booking_id}`}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Proceed to Payment
              </button>
            </div>

            <button
              onClick={() => setBookingResult(null)}
              className="w-full mt-4 bg-gray-100 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-200 transition-colors"
            >
              Book Another Tour
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Available Schedules */}
            <div className="lg:col-span-2">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
                <h2 className="text-2xl font-bold text-gray-900">Available Tours</h2>
                
                <div className="flex flex-col sm:flex-row gap-4">
                  {/* Date Filter */}
                  <div className="flex flex-col">
                    <label className="text-sm font-medium text-gray-700 mb-1">
                      Select Date
                    </label>
                    <input
                      type="date"
                      value={selectedDate}
                      onChange={(e) => handleDateChange(e.target.value)}
                      min={new Date().toISOString().split('T')[0]}
                      className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                    />
                  </div>
                  
                  {/* Tour Type Filter */}
                  <div className="flex flex-col">
                    <label className="text-sm font-medium text-gray-700 mb-1">
                      Tour Type
                    </label>
                    <select
                      value={selectedTourType || 0}
                      onChange={(e) => handleTourTypeChange(parseInt(e.target.value))}
                      className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                    >
                      <option value={0}>All Tour Types</option>
                      {tourTypes.map((tourType) => (
                        <option key={tourType.id} value={tourType.id}>
                          {tourType.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
              
              {/* Filter Summary */}
              <div className="mb-4 flex flex-wrap items-center gap-2">
                <span className="text-sm text-gray-600">
                  Showing {filteredSchedules.length} tour{filteredSchedules.length !== 1 ? 's' : ''}
                </span>
                {selectedTourType && selectedTourType !== 0 && (
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                    {tourTypes.find(t => t.id === selectedTourType)?.name}
                    <button
                      onClick={() => handleTourTypeChange(0)}
                      className="ml-1 text-blue-600 hover:text-blue-800"
                    >
                      ×
                    </button>
                  </span>
                )}
                {selectedDate && (
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    {formatDate(selectedDate + 'T00:00:00')}
                    <button
                      onClick={() => handleDateChange('')}
                      className="ml-1 text-green-600 hover:text-green-800"
                    >
                      ×
                    </button>
                  </span>
                )}
                {(selectedTourType || selectedDate) && (
                  <button
                    onClick={() => {
                      setSelectedDate('');
                      setSelectedTourType(null);
                    }}
                    className="text-xs text-gray-500 hover:text-gray-700 underline"
                  >
                    Clear all filters
                  </button>
                )}
              </div>
              
              {filteredSchedules.length === 0 ? (
                <div className="text-center py-8">
                  <div className="text-gray-400 mb-4">
                    <Calendar className="w-16 h-16 mx-auto" />
                  </div>
                  <p className="text-gray-600 text-lg mb-2">No tours available</p>
                  <p className="text-gray-500 text-sm">
                    {selectedDate && selectedTourType ? (
                      `No ${tourTypes.find(t => t.id === selectedTourType)?.name} tours available on ${formatDate(selectedDate + 'T00:00:00')}`
                    ) : selectedDate ? (
                      `No tours available on ${formatDate(selectedDate + 'T00:00:00')}`
                    ) : selectedTourType ? (
                      `No ${tourTypes.find(t => t.id === selectedTourType)?.name} tours available`
                    ) : (
                      'Try selecting a different date or tour type'
                    )}
                  </p>
                  <button
                    onClick={() => {
                      setSelectedDate('');
                      setSelectedTourType(null);
                    }}
                    className="mt-4 text-blue-600 hover:text-blue-800 text-sm underline"
                  >
                    Clear filters
                  </button>
                </div>
              ) : (
                <div className="grid gap-6">
                  {filteredSchedules.map((schedule) => (
                    <div
                      key={schedule.id}
                      className={`bg-white rounded-lg shadow-md p-6 cursor-pointer transition-all ${
                        selectedSchedule?.id === schedule.id 
                          ? 'ring-2 ring-blue-500 border-blue-500' 
                          : 'hover:shadow-lg border border-gray-200'
                      }`}
                      onClick={() => handleScheduleSelect(schedule)}
                    >
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="text-xl font-semibold text-gray-900">{schedule.tour_type_name}</h3>
                          <p className="text-gray-600 flex items-center mt-1">
                            <Ship className="w-4 h-4 mr-1" />
                            {schedule.boat_name}
                          </p>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold text-blue-600">
                            ฿{schedule.price_per_person.toLocaleString()}
                          </div>
                          <div className="text-sm text-gray-500">per person</div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div className="flex items-center text-gray-600">
                          <Calendar className="w-4 h-4 mr-2" />
                          <div>
                            <div className="font-medium">{formatDate(schedule.departure_time)}</div>
                            <div className="text-sm">Departure: {formatTime(schedule.departure_time)}</div>
                          </div>
                        </div>
                        <div className="flex items-center text-gray-600">
                          <Clock className="w-4 h-4 mr-2" />
                          <div>
                            <div className="text-sm">Return Time</div>
                            <div className="font-medium">{formatTime(schedule.return_time)}</div>
                          </div>
                        </div>
                      </div>

                      <div className="flex justify-between items-center">
                        <div className="flex items-center text-gray-600">
                          <Users className="w-4 h-4 mr-2" />
                          {schedule.available_spots} spots available
                        </div>
                        <div className={`px-3 py-1 rounded-full text-sm ${
                          schedule.status === 'SCHEDULED' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {schedule.status}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Booking Form */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow-md p-6 sticky top-6">
                <h3 className="text-xl font-bold text-gray-900 mb-6">Book Your Tour</h3>
                
                {!selectedSchedule ? (
                  <div className="text-center py-8">
                    <div className="mb-4">
                      <CreditCard className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                    </div>
                    <p className="text-gray-600 mb-2">Ready to book your adventure?</p>
                    <p className="text-sm text-gray-500">
                      Select a tour schedule from the left to continue with your booking.
                    </p>
                  </div>
                ) : (
                  <div>
                    {/* Selected Tour Summary */}
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                      <h4 className="font-semibold text-blue-900 mb-2">Selected Tour</h4>
                      <p className="text-blue-800 font-medium">{selectedSchedule.tour_type_name}</p>
                      <p className="text-blue-700 text-sm">{selectedSchedule.boat_name}</p>
                      <div className="text-blue-700 text-sm mt-2">
                        <div className="font-medium">{formatDate(selectedSchedule.departure_time)}</div>
                        <div>Departure: {formatTime(selectedSchedule.departure_time)} | Return: {formatTime(selectedSchedule.return_time)}</div>
                      </div>
                      <p className="text-blue-900 font-semibold mt-2">
                        ฿{selectedSchedule.price_per_person.toLocaleString()} per person
                      </p>
                    </div>

                    <form onSubmit={handleBookingSubmit} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={bookingForm.customer_name}
                        onChange={(e) => setBookingForm(prev => ({ ...prev, customer_name: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Enter your full name"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        value={bookingForm.customer_email}
                        onChange={(e) => setBookingForm(prev => ({ ...prev, customer_email: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Enter your email"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        value={bookingForm.customer_phone}
                        onChange={(e) => setBookingForm(prev => ({ ...prev, customer_phone: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Enter your phone number"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Number of Guests *
                      </label>
                      <select
                        required
                        value={bookingForm.number_of_guests}
                        onChange={(e) => setBookingForm(prev => ({ ...prev, number_of_guests: parseInt(e.target.value) }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        {Array.from({ length: Math.min(selectedSchedule.available_spots, 10) }, (_, i) => (
                          <option key={i + 1} value={i + 1}>
                            {i + 1} {i === 0 ? 'Guest' : 'Guests'}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Special Requests
                      </label>
                      <textarea
                        value={bookingForm.special_requests}
                        onChange={(e) => setBookingForm(prev => ({ ...prev, special_requests: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        rows={3}
                        placeholder="Any special requests or dietary requirements..."
                      />
                    </div>

                    <div className="border-t pt-4">
                      <div className="flex justify-between items-center mb-4">
                        <span className="text-sm text-gray-600">
                          {bookingForm.number_of_guests} × ฿{selectedSchedule.price_per_person.toLocaleString()}
                        </span>
                        <span className="text-xl font-bold text-gray-900">
                          ฿{(selectedSchedule.price_per_person * bookingForm.number_of_guests).toLocaleString()}
                        </span>
                      </div>
                      
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
                      >
                        {isSubmitting ? (
                          <>
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                            Creating Booking...
                          </>
                        ) : (
                          <>
                            <CreditCard className="w-4 h-4 mr-2" />
                            Book Now
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}