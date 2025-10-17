'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { CreditCard, Calendar, MapPin, Users, Clock, Ship } from 'lucide-react';

interface BookingDetails {
  id: number;
  booking_reference: string;
  customer_name: string;
  customer_email: string;
  customer_phone?: string;
  tour_type_name: string;
  boat_name: string;
  departure_date: string;
  departure_time: string;
  return_time?: string;
  number_of_guests: number;
  total_amount: number;
  payment_status: string;
  booking_status: string;
  special_requests?: string;
  price_per_person: number;
}

export default function BookingPaymentPage() {
  const [booking, setBooking] = useState<BookingDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const router = useRouter();
  const params = useParams();
  
  const bookingId = params.booking_id as string;

  useEffect(() => {
    if (bookingId) {
      fetchBookingDetails();
    }
  }, [bookingId]);

  const fetchBookingDetails = async () => {
    try {
      const response = await fetch(`/api/bookings?booking_id=${bookingId}`);
      const result = await response.json();
      
      if (result.success) {
        setBooking(result.data);
        
        // If payment is already completed, redirect to success page
        if (result.data.payment_status === 'COMPLETED') {
          router.push(`/booking/payment/success?booking_id=${bookingId}`);
          return;
        }
      } else {
        alert('Booking not found');
        router.push('/');
      }
    } catch (error) {
      console.error('Error fetching booking:', error);
      alert('Error loading booking details');
      router.push('/');
    } finally {
      setLoading(false);
    }
  };

  const initiatePayment = async () => {
    if (!bookingId) return;

    setPaymentLoading(true);
    try {
      const response = await fetch('/api/payment/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ booking_id: parseInt(bookingId) })
      });

      const result = await response.json();
      
      if (result.success) {
        // Redirect to PayPal
        window.location.href = result.data.approval_url;
      } else {
        alert(result.error || 'Failed to create payment');
      }
    } catch (error) {
      console.error('Error creating payment:', error);
      alert('Failed to create payment. Please try again.');
    } finally {
      setPaymentLoading(false);
    }
  };

  const formatDateTime = (date: string, time: string) => {
    return new Date(`${date} ${time}`).toLocaleString();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Booking Not Found</h2>
          <button
            onClick={() => router.push('/')}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
          >
            Return Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          {/* Header */}
          <div className="bg-blue-600 text-white px-8 py-6">
            <h1 className="text-3xl font-bold">Complete Your Payment</h1>
            <p className="mt-2">Booking Reference: {booking.booking_reference}</p>
          </div>

          <div className="px-8 py-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Booking Details */}
              <div>
                <h2 className="text-2xl font-semibold text-gray-900 mb-6">Booking Details</h2>
                
                <div className="space-y-4">
                  <div className="flex items-center">
                    <Ship className="w-5 h-5 text-blue-600 mr-3" />
                    <div>
                      <p className="font-medium text-gray-900">{booking.tour_type_name}</p>
                      <p className="text-gray-600">on {booking.boat_name}</p>
                    </div>
                  </div>

                  <div className="flex items-center">
                    <Calendar className="w-5 h-5 text-blue-600 mr-3" />
                    <div>
                      <p className="font-medium text-gray-900">
                        {formatDateTime(booking.departure_date, booking.departure_time)}
                      </p>
                      {booking.return_time && (
                        <p className="text-gray-600">Returns at {booking.return_time}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center">
                    <Users className="w-5 h-5 text-blue-600 mr-3" />
                    <div>
                      <p className="font-medium text-gray-900">{booking.number_of_guests} Guests</p>
                      <p className="text-gray-600">฿{booking.price_per_person.toLocaleString()} per person</p>
                    </div>
                  </div>

                  <div className="flex items-center">
                    <MapPin className="w-5 h-5 text-blue-600 mr-3" />
                    <div>
                      <p className="font-medium text-gray-900">Customer Details</p>
                      <p className="text-gray-600">{booking.customer_name}</p>
                      <p className="text-gray-600">{booking.customer_email}</p>
                      {booking.customer_phone && (
                        <p className="text-gray-600">{booking.customer_phone}</p>
                      )}
                    </div>
                  </div>

                  {booking.special_requests && (
                    <div className="bg-gray-50 rounded-lg p-4">
                      <h4 className="font-medium text-gray-900 mb-2">Special Requests</h4>
                      <p className="text-gray-600">{booking.special_requests}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Payment Summary */}
              <div>
                <h2 className="text-2xl font-semibold text-gray-900 mb-6">Payment Summary</h2>
                
                <div className="bg-gray-50 rounded-lg p-6">
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">
                        {booking.number_of_guests} × ฿{booking.price_per_person.toLocaleString()}
                      </span>
                      <span className="font-medium">
                        ฿{(booking.number_of_guests * booking.price_per_person).toLocaleString()}
                      </span>
                    </div>
                    
                    <div className="border-t pt-3">
                      <div className="flex justify-between">
                        <span className="text-lg font-semibold text-gray-900">Total Amount</span>
                        <span className="text-2xl font-bold text-blue-600">
                          ฿{booking.total_amount.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-8">
                    <button
                      onClick={initiatePayment}
                      disabled={paymentLoading}
                      className="w-full bg-blue-600 text-white py-4 px-6 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center text-lg font-medium"
                    >
                      {paymentLoading ? (
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                      ) : (
                        <CreditCard className="w-5 h-5 mr-2" />
                      )}
                      {paymentLoading ? 'Processing...' : 'Pay with PayPal'}
                    </button>
                  </div>

                  <div className="mt-4 text-center">
                    <p className="text-sm text-gray-500">
                      Secure payment processing through PayPal
                    </p>
                  </div>
                </div>

                {/* Payment Info */}
                <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <div className="flex items-center">
                    <Clock className="w-5 h-5 text-yellow-600 mr-2" />
                    <h4 className="font-medium text-yellow-800">Important</h4>
                  </div>
                  <ul className="mt-2 text-yellow-700 text-sm space-y-1">
                    <li>• Your booking is reserved for 15 minutes</li>
                    <li>• Complete payment to confirm your reservation</li>
                    <li>• You'll receive a confirmation email after payment</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}