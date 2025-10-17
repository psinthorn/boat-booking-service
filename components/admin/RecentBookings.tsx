'use client';

import Link from 'next/link';
import { Calendar, User, CreditCard, Eye } from 'lucide-react';

interface RecentBookingsProps {
  bookings: any[];
}

export default function RecentBookings({ bookings }: RecentBookingsProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'CONFIRMED':
        return 'bg-green-100 text-green-800';
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800';
      case 'CANCELLED':
        return 'bg-red-100 text-red-800';
      case 'COMPLETED':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case 'PAID':
        return 'bg-green-100 text-green-800';
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800';
      case 'FAILED':
        return 'bg-red-100 text-red-800';
      case 'REFUNDED':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="bg-white shadow rounded-lg">
      <div className="px-4 py-5 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-900">Recent Bookings</h3>
          <Link
            href="/admin/bookings"
            className="text-sm font-medium text-blue-600 hover:text-blue-500"
          >
            View all
          </Link>
        </div>

        <div className="flow-root">
          <ul role="list" className="-my-5 divide-y divide-gray-200">
            {bookings.map((booking) => (
              <li key={booking.id} className="py-4">
                <div className="flex items-center space-x-4">
                  <div className="flex-shrink-0">
                    <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                      <User className="h-5 w-5 text-blue-600" />
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {booking.customer_name}
                    </p>
                    <p className="text-sm text-gray-500 truncate">
                      {booking.customer_email}
                    </p>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">
                      {booking.tour_name}
                    </p>
                    <div className="flex items-center text-sm text-gray-500">
                      <Calendar className="h-4 w-4 mr-1" />
                      {new Date(booking.departure_time).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900">
                      ${booking.total_amount}
                    </p>
                    <p className="text-sm text-gray-500">
                      {booking.number_of_guests} guest{booking.number_of_guests !== 1 ? 's' : ''}
                    </p>
                  </div>
                  <div className="flex flex-col space-y-1">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                        booking.booking_status
                      )}`}
                    >
                      {booking.booking_status}
                    </span>
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPaymentStatusColor(
                        booking.payment_status
                      )}`}
                    >
                      {booking.payment_status}
                    </span>
                  </div>
                  <div className="flex-shrink-0">
                    <Link
                      href={`/admin/bookings/${booking.id}`}
                      className="text-blue-600 hover:text-blue-500"
                    >
                      <Eye className="h-5 w-5" />
                    </Link>
                  </div>
                </div>
              </li>
            ))}
            {bookings.length === 0 && (
              <li className="py-8">
                <div className="text-center text-gray-500">
                  <Calendar className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p className="text-sm">No recent bookings</p>
                </div>
              </li>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}