import AdminLayout from '@/components/admin/AdminLayout';
import { query } from '@/lib/db';
import { notFound } from 'next/navigation';
import { ArrowLeft, Edit, Save, X, Calendar, User, MapPin, DollarSign, Clock, Users, Mail, Phone } from 'lucide-react';
import Link from 'next/link';

interface BookingDetailProps {
  params: {
    id: string;
  };
}

async function getBookingDetails(id: string) {
  try {
    const bookingResult = await query(`
      SELECT 
        b.*,
        ti.name as tour_name,
        ti.short_description as tour_description,
        ti.featured_image,
        ts.departure_time,
        ts.return_time,
        boat.name as boat_name,
        boat.capacity,
        (
          SELECT COUNT(*) 
          FROM bookings b2 
          WHERE b2.tour_schedule_id = ts.id 
          AND b2.status != 'cancelled'
        ) as total_bookings
      FROM bookings b
      JOIN tour_schedules ts ON b.tour_schedule_id = ts.id
      JOIN tour_items ti ON ts.tour_item_id = ti.id
      JOIN boats boat ON ts.boat_id = boat.id
      WHERE b.id = ?
    `, [id]);

    if (bookingResult.rows.length === 0) {
      return null;
    }

    return bookingResult.rows[0];
  } catch (error) {
    console.error('Error fetching booking details:', error);
    return null;
  }
}

const getStatusBadge = (status: string) => {
  const statusClasses = {
    pending: 'bg-yellow-100 text-yellow-800',
    confirmed: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800',
    completed: 'bg-blue-100 text-blue-800'
  };
  
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusClasses[status as keyof typeof statusClasses] || 'bg-gray-100 text-gray-800'}`}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
};

const getPaymentStatusBadge = (status: string) => {
  const statusClasses = {
    pending: 'bg-yellow-100 text-yellow-800',
    paid: 'bg-green-100 text-green-800',
    failed: 'bg-red-100 text-red-800',
    refunded: 'bg-gray-100 text-gray-800'
  };
  
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusClasses[status as keyof typeof statusClasses] || 'bg-gray-100 text-gray-800'}`}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
};

export default async function BookingDetailPage({ params }: BookingDetailProps) {
  const booking = await getBookingDetails(params.id);

  if (!booking) {
    notFound();
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link
              href="/admin/bookings"
              className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-gray-700"
            >
              <ArrowLeft className="h-4 w-4 mr-1" />
              Back to Bookings
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Booking #{booking.id}</h1>
              <p className="text-sm text-gray-500">
                Created on {new Date(booking.created_at).toLocaleDateString()}
              </p>
            </div>
          </div>
          <div className="flex space-x-3">
            <Link
              href={`/admin/bookings/${booking.id}/edit`}
              className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
            >
              <Edit className="h-4 w-4 mr-2" />
              Edit Booking
            </Link>
          </div>
        </div>

        {/* Status Overview */}
        <div className="bg-white shadow rounded-lg p-6">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            <div>
              <dt className="text-sm font-medium text-gray-500">Booking Status</dt>
              <dd className="mt-1">{getStatusBadge(booking.status)}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Payment Status</dt>
              <dd className="mt-1">{getPaymentStatusBadge(booking.payment_status)}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Total Amount</dt>
              <dd className="mt-1 text-2xl font-bold text-gray-900">
                ${booking.total_amount?.toLocaleString()}
              </dd>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Customer Information */}
          <div className="bg-white shadow rounded-lg">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">Customer Information</h3>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-center space-x-3">
                <User className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="text-sm font-medium text-gray-900">{booking.customer_name}</p>
                  <p className="text-sm text-gray-500">Customer Name</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <Mail className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="text-sm font-medium text-gray-900">{booking.customer_email}</p>
                  <p className="text-sm text-gray-500">Email Address</p>
                </div>
              </div>

              {booking.customer_phone && (
                <div className="flex items-center space-x-3">
                  <Phone className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">{booking.customer_phone}</p>
                    <p className="text-sm text-gray-500">Phone Number</p>
                  </div>
                </div>
              )}

              <div className="flex items-center space-x-3">
                <Users className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="text-sm font-medium text-gray-900">{booking.number_of_guests} guests</p>
                  <p className="text-sm text-gray-500">Party Size</p>
                </div>
              </div>

              {booking.special_requests && (
                <div className="pt-4 border-t border-gray-200">
                  <p className="text-sm font-medium text-gray-900 mb-2">Special Requests</p>
                  <p className="text-sm text-gray-600">{booking.special_requests}</p>
                </div>
              )}
            </div>
          </div>

          {/* Tour Information */}
          <div className="bg-white shadow rounded-lg">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">Tour Information</h3>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-center space-x-3">
                <MapPin className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="text-sm font-medium text-gray-900">{booking.tour_name}</p>
                  <p className="text-sm text-gray-500">Tour Package</p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <Calendar className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {new Date(booking.departure_time).toLocaleDateString()}
                  </p>
                  <p className="text-sm text-gray-500">Tour Date</p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <Clock className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {new Date(booking.departure_time).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit'
                    })} - {new Date(booking.return_time).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                  <p className="text-sm text-gray-500">Duration</p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <DollarSign className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="text-sm font-medium text-gray-900">{booking.boat_name}</p>
                  <p className="text-sm text-gray-500">Assigned Boat</p>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-200">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Boat Capacity:</span>
                  <span className="font-medium">{booking.capacity} guests</span>
                </div>
                <div className="flex justify-between text-sm mt-1">
                  <span className="text-gray-500">Current Bookings:</span>
                  <span className="font-medium">{booking.total_bookings} / {booking.capacity}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Booking Timeline */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Booking Timeline</h3>
          </div>
          <div className="p-6">
            <div className="flow-root">
              <ul className="-mb-8">
                <li>
                  <div className="relative pb-8">
                    <span className="absolute top-5 left-5 -ml-px h-full w-0.5 bg-gray-200" aria-hidden="true" />
                    <div className="relative flex items-start space-x-3">
                      <div>
                        <div className="relative px-1">
                          <div className="h-8 w-8 bg-blue-500 rounded-full ring-8 ring-white flex items-center justify-center">
                            <Calendar className="h-4 w-4 text-white" />
                          </div>
                        </div>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div>
                          <div className="text-sm">
                            <span className="font-medium text-gray-900">Booking Created</span>
                          </div>
                          <p className="mt-0.5 text-sm text-gray-500">
                            Customer made the booking request
                          </p>
                        </div>
                        <div className="mt-2 text-sm text-gray-700">
                          <time dateTime={booking.created_at}>
                            {new Date(booking.created_at).toLocaleString()}
                          </time>
                        </div>
                      </div>
                    </div>
                  </div>
                </li>

                {booking.payment_status === 'paid' && (
                  <li>
                    <div className="relative">
                      <div className="relative flex items-start space-x-3">
                        <div>
                          <div className="relative px-1">
                            <div className="h-8 w-8 bg-green-500 rounded-full ring-8 ring-white flex items-center justify-center">
                              <DollarSign className="h-4 w-4 text-white" />
                            </div>
                          </div>
                        </div>
                        <div className="min-w-0 flex-1">
                          <div>
                            <div className="text-sm">
                              <span className="font-medium text-gray-900">Payment Completed</span>
                            </div>
                            <p className="mt-0.5 text-sm text-gray-500">
                              Payment of ${booking.total_amount?.toLocaleString()} was processed
                            </p>
                          </div>
                          <div className="mt-2 text-sm text-gray-700">
                            <time dateTime={booking.updated_at}>
                              {new Date(booking.updated_at).toLocaleString()}
                            </time>
                          </div>
                        </div>
                      </div>
                    </div>
                  </li>
                )}
              </ul>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
          <div className="flex flex-wrap gap-3">
            {booking.status === 'pending' && (
              <button className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700">
                Confirm Booking
              </button>
            )}
            
            {booking.status === 'confirmed' && booking.payment_status === 'pending' && (
              <button className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700">
                Send Payment Reminder
              </button>
            )}

            <button className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
              Send Email
            </button>

            <button className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
              Print Voucher
            </button>

            {booking.status !== 'cancelled' && (
              <button className="inline-flex items-center px-4 py-2 border border-red-300 rounded-md shadow-sm text-sm font-medium text-red-700 bg-white hover:bg-red-50">
                Cancel Booking
              </button>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}