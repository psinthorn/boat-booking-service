'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { CheckCircle, Calendar, Ship, Users, Clock } from 'lucide-react';

interface BookingDetails {
  booking_reference: string;
  customer_name: string;
  customer_email: string;
  tour_type_name: string;
  boat_name: string;
  departure_date: string;
  departure_time: string;
  number_of_passengers: number;
  total_amount: number;
  payment_status: string;
  booking_status: string;
}

export default function PaymentSuccessPage() {
  const [booking, setBooking] = useState<BookingDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const bookingId = searchParams.get('booking_id');
  const orderId = searchParams.get('order_id');

  useEffect(() => {
    if (bookingId) {
      // Auto-capture payment if order_id is present
      if (orderId) {
        capturePayment();
      } else {
        fetchBookingDetails();
      }
    } else {
      setError('No booking ID provided');
      setLoading(false);
    }
  }, [bookingId, orderId]);

  const capturePayment = async () => {
    try {
      const response = await fetch('/api/payment/capture', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          order_id: orderId,
          booking_id: bookingId
        })
      });

      const result = await response.json();
      
      if (result.success) {
        setBooking(result.data.booking_details);
      } else {
        setError(result.error || 'Failed to process payment');
      }
    } catch (error) {
      console.error('Error capturing payment:', error);
      setError('Failed to process payment');
    } finally {
      setLoading(false);
    }
  };

  const fetchBookingDetails = async () => {
    try {
      const response = await fetch(`/api/bookings?booking_id=${bookingId}`);
      const result = await response.json();
      
      if (result.success) {
        setBooking(result.data);
      } else {
        setError(result.error || 'Booking not found');
      }
    } catch (error) {
      console.error('Error fetching booking:', error);
      setError('Failed to fetch booking details');
    } finally {
      setLoading(false);
    }
  };

  const formatDateTime = (date: string, time: string) => {
    return new Date(`${date} ${time}`).toLocaleString();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Processing your payment...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md mx-auto bg-white rounded-lg shadow-lg p-8 text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Payment Error</h1>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={() => router.push('/booking')}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          {/* Success Header */}
          <div className="bg-green-50 border-b border-green-200 px-8 py-6">
            <div className="flex items-center">
              <CheckCircle className="w-12 h-12 text-green-600 mr-4" />
              <div>
                <h1 className="text-3xl font-bold text-green-900">Payment Successful!</h1>
                <p className="text-green-700 mt-1">Your booking has been confirmed</p>
              </div>
            </div>
          </div>

          {/* Booking Details */}
          {booking && (
            <div className="px-8 py-6">
              <div className="mb-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Booking Confirmation</h2>
                <div className="bg-gray-50 rounded-lg p-4 mb-6">
                  <p className="text-sm text-gray-600">Booking Reference</p>
                  <p className="text-2xl font-bold text-gray-900">{booking.booking_reference}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div className="space-y-4">
                  <h3 className="font-semibold text-gray-900 flex items-center">
                    <Ship className="w-5 h-5 mr-2" />
                    Tour Details
                  </h3>
                  <div className="space-y-2">
                    <p className="text-gray-700"><strong>Tour:</strong> {booking.tour_type_name}</p>
                    <p className="text-gray-700"><strong>Boat:</strong> {booking.boat_name}</p>
                    <div className="flex items-center text-gray-700">
                      <Calendar className="w-4 h-4 mr-2" />
                      {booking.departure_date && booking.departure_time && formatDateTime(booking.departure_date, booking.departure_time)}
                    </div>
                    <div className="flex items-center text-gray-700">
                      <Users className="w-4 h-4 mr-2" />
                      {booking.number_of_passengers} {booking.number_of_passengers === 1 ? 'Guest' : 'Guests'}
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="font-semibold text-gray-900">Customer Information</h3>
                  <div className="space-y-2">
                    <p className="text-gray-700"><strong>Name:</strong> {booking.customer_name}</p>
                    <p className="text-gray-700"><strong>Email:</strong> {booking.customer_email}</p>
                  </div>

                  <div className="pt-4 border-t">
                    <h3 className="font-semibold text-gray-900 mb-2">Payment Summary</h3>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-700">Total Amount</span>
                      <span className="text-2xl font-bold text-gray-900">
                        ฿{booking.total_amount.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between items-center mt-1">
                      <span className="text-sm text-gray-600">Payment Status</span>
                      <span className="text-sm font-medium text-green-600">
                        {booking.payment_status}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Next Steps */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
                <h3 className="font-semibold text-blue-900 mb-3 flex items-center">
                  <Clock className="w-5 h-5 mr-2" />
                  What's Next?
                </h3>
                <ul className="space-y-2 text-blue-800">
                  <li>• You will receive a confirmation email shortly</li>
                  <li>• Please arrive 15 minutes before departure time</li>
                  <li>• Bring a valid ID and this booking reference</li>
                  <li>• Check weather conditions before departure</li>
                </ul>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-4">
                <button
                  onClick={() => router.push('/user/dashboard')}
                  className="flex-1 bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 transition-colors text-center"
                >
                  View My Bookings
                </button>
                <button
                  onClick={() => router.push('/')}
                  className="flex-1 bg-gray-100 text-gray-700 py-3 px-6 rounded-lg hover:bg-gray-200 transition-colors text-center"
                >
                  Back to Home
                </button>
                <button
                  onClick={() => window.print()}
                  className="bg-gray-100 text-gray-700 py-3 px-6 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Print Confirmation
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}