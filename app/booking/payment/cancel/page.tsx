'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { XCircle, ArrowLeft, CreditCard, RotateCcw } from 'lucide-react';

interface BookingDetails {
  booking_reference: string;
  customer_name: string;
  tour_type_name: string;
  boat_name: string;
  departure_date: string;
  departure_time: string;
  total_amount: number;
  payment_status: string;
}

export default function PaymentCancelPage() {
  const [booking, setBooking] = useState<BookingDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const bookingId = searchParams.get('booking_id');

  useEffect(() => {
    if (bookingId) {
      fetchBookingDetails();
    } else {
      setLoading(false);
    }
  }, [bookingId]);

  const fetchBookingDetails = async () => {
    try {
      const response = await fetch(`/api/bookings?booking_id=${bookingId}`);
      const result = await response.json();
      
      if (result.success) {
        setBooking(result.data);
      }
    } catch (error) {
      console.error('Error fetching booking:', error);
    } finally {
      setLoading(false);
    }
  };

  const retryPayment = async () => {
    if (!bookingId) return;

    try {
      const response = await fetch('/api/payment/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ booking_id: bookingId })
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

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          {/* Cancel Header */}
          <div className="bg-orange-50 border-b border-orange-200 px-8 py-6">
            <div className="flex items-center">
              <XCircle className="w-12 h-12 text-orange-600 mr-4" />
              <div>
                <h1 className="text-3xl font-bold text-orange-900">Payment Cancelled</h1>
                <p className="text-orange-700 mt-1">Your payment was not completed</p>
              </div>
            </div>
          </div>

          <div className="px-8 py-6">
            <div className="text-center mb-8">
              <p className="text-gray-600 text-lg mb-4">
                Don't worry! Your booking is still reserved for a limited time.
              </p>
              <p className="text-gray-500">
                You can complete your payment now or return later using your booking reference.
              </p>
            </div>

            {/* Booking Summary */}
            {booking && (
              <div className="bg-gray-50 rounded-lg p-6 mb-8">
                <h3 className="font-semibold text-gray-900 mb-4">Booking Summary</h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Booking Reference:</span>
                    <span className="font-medium">{booking.booking_reference}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Tour:</span>
                    <span className="font-medium">{booking.tour_type_name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Boat:</span>
                    <span className="font-medium">{booking.boat_name}</span>
                  </div>
                  {booking.departure_date && booking.departure_time && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Departure:</span>
                      <span className="font-medium">
                        {formatDateTime(booking.departure_date, booking.departure_time)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between border-t pt-2">
                    <span className="text-gray-600">Total Amount:</span>
                    <span className="font-bold text-lg">฿{booking.total_amount.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="space-y-4">
              {bookingId && (
                <button
                  onClick={retryPayment}
                  className="w-full bg-blue-600 text-white py-4 px-6 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center text-lg font-medium"
                >
                  <CreditCard className="w-5 h-5 mr-2" />
                  Complete Payment Now
                </button>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  onClick={() => router.push('/booking')}
                  className="bg-gray-100 text-gray-700 py-3 px-6 rounded-lg hover:bg-gray-200 transition-colors flex items-center justify-center"
                >
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Book Another Tour
                </button>
                <button
                  onClick={() => router.push('/')}
                  className="bg-gray-100 text-gray-700 py-3 px-6 rounded-lg hover:bg-gray-200 transition-colors flex items-center justify-center"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Home
                </button>
              </div>
            </div>

            {/* Help Information */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mt-8">
              <h3 className="font-semibold text-blue-900 mb-3">Need Help?</h3>
              <ul className="space-y-2 text-blue-800 text-sm">
                <li>• Your booking is held for 15 minutes without payment</li>
                <li>• You can complete payment later using your booking reference</li>
                <li>• Contact our support team if you need assistance</li>
                <li>• All payments are processed securely through PayPal</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}