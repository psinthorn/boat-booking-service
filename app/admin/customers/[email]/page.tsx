import AdminLayout from '@/components/admin/AdminLayout';
import { query } from '@/lib/db';
import { notFound } from 'next/navigation';
import { ArrowLeft, Edit, User, Mail, Phone, Calendar, DollarSign, MapPin, Clock } from 'lucide-react';
import Link from 'next/link';

interface CustomerDetailProps {
  params: {
    email: string;
  };
}

async function getCustomerDetails(email: string) {
  try {
    const decodedEmail = decodeURIComponent(email);
    
    // Get customer summary
    const customerResult = await query(`
      SELECT 
        c.name as customer_name,
        c.email as customer_email,
        c.phone as customer_phone,
        COUNT(b.id) as total_bookings,
        SUM(b.total_amount) as total_spent,
        MIN(b.created_at) as first_booking,
        MAX(b.created_at) as last_booking,
        AVG(b.total_amount) as avg_booking_value,
        SUM(CASE WHEN b.booking_status = 'CONFIRMED' THEN 1 ELSE 0 END) as confirmed_bookings,
        SUM(CASE WHEN b.booking_status = 'CANCELLED' THEN 1 ELSE 0 END) as cancelled_bookings
      FROM bookings b
      JOIN customers c ON b.customer_id = c.id
      WHERE c.email = ?
      GROUP BY c.email, c.name, c.phone
    `, [decodedEmail]);

    if (customerResult.rows.length === 0) {
      return null;
    }

    // Get booking history
    const bookingsResult = await query(`
      SELECT 
        b.*,
        c.name as customer_name,
        c.email as customer_email,
        ti.name as tour_name,
        ts.departure_time,
        ts.return_time,
        boat.name as boat_name
      FROM bookings b
      JOIN customers c ON b.customer_id = c.id
      JOIN tour_schedules ts ON b.tour_schedule_id = ts.id
      JOIN tour_items ti ON ts.tour_item_id = ti.id
      JOIN boats boat ON ts.boat_id = boat.id
      WHERE c.email = ?
      ORDER BY b.created_at DESC
    `, [decodedEmail]);

    return {
      customer: customerResult.rows[0],
      bookings: bookingsResult.rows
    };
  } catch (error) {
    console.error('Error fetching customer details:', error);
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

const getCustomerType = (totalBookings: number, totalSpent: number) => {
  if (totalBookings >= 5 || totalSpent >= 2000) {
    return { type: 'VIP', color: 'bg-purple-100 text-purple-800' };
  } else if (totalBookings >= 3 || totalSpent >= 1000) {
    return { type: 'Regular', color: 'bg-blue-100 text-blue-800' };
  } else if (totalBookings >= 2) {
    return { type: 'Returning', color: 'bg-green-100 text-green-800' };
  } else {
    return { type: 'New', color: 'bg-gray-100 text-gray-800' };
  }
};

export default async function CustomerDetailPage({ params }: CustomerDetailProps) {
  const data = await getCustomerDetails(params.email);

  if (!data) {
    notFound();
  }

  const { customer, bookings } = data;
  const customerType = getCustomerType(customer.total_bookings, customer.total_spent);

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link
              href="/admin/customers"
              className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-gray-700"
            >
              <ArrowLeft className="h-4 w-4 mr-1" />
              Back to Customers
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{customer.customer_name}</h1>
              <p className="text-sm text-gray-500">Customer Profile</p>
            </div>
          </div>
          <div className="flex space-x-3">
            <Link
              href={`/admin/customers/${encodeURIComponent(customer.customer_email)}/edit`}
              className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
            >
              <Edit className="h-4 w-4 mr-2" />
              Edit Customer
            </Link>
          </div>
        </div>

        {/* Customer Overview */}
        <div className="bg-white shadow rounded-lg p-6">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <dt className="text-sm font-medium text-gray-500">Customer Type</dt>
              <dd className="mt-1">
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${customerType.color}`}>
                  {customerType.type}
                </span>
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Total Bookings</dt>
              <dd className="mt-1 text-2xl font-bold text-gray-900">{customer.total_bookings}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Total Spent</dt>
              <dd className="mt-1 text-2xl font-bold text-gray-900">
                ${customer.total_spent?.toLocaleString()}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Avg Booking Value</dt>
              <dd className="mt-1 text-2xl font-bold text-gray-900">
                ${Math.round(customer.avg_booking_value || 0).toLocaleString()}
              </dd>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Contact Information */}
          <div className="bg-white shadow rounded-lg">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">Contact Information</h3>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-center space-x-3">
                <User className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="text-sm font-medium text-gray-900">{customer.customer_name}</p>
                  <p className="text-sm text-gray-500">Full Name</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <Mail className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="text-sm font-medium text-gray-900">{customer.customer_email}</p>
                  <p className="text-sm text-gray-500">Email Address</p>
                </div>
              </div>

              {customer.customer_phone && (
                <div className="flex items-center space-x-3">
                  <Phone className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">{customer.customer_phone}</p>
                    <p className="text-sm text-gray-500">Phone Number</p>
                  </div>
                </div>
              )}

              <div className="pt-4 border-t border-gray-200">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">First Booking:</span>
                  <span className="font-medium">{new Date(customer.first_booking).toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between text-sm mt-1">
                  <span className="text-gray-500">Last Booking:</span>
                  <span className="font-medium">{new Date(customer.last_booking).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Booking Statistics */}
          <div className="bg-white shadow rounded-lg">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">Booking Statistics</h3>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <span className="text-sm text-gray-600">Confirmed</span>
                </div>
                <span className="text-sm font-medium">{customer.confirmed_bookings}</span>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                  <span className="text-sm text-gray-600">Cancelled</span>
                </div>
                <span className="text-sm font-medium">{customer.cancelled_bookings}</span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                  <span className="text-sm text-gray-600">Pending</span>
                </div>
                <span className="text-sm font-medium">
                  {customer.total_bookings - customer.confirmed_bookings - customer.cancelled_bookings}
                </span>
              </div>

              <div className="pt-4 border-t border-gray-200">
                <div className="text-center">
                  <p className="text-sm text-gray-500">Success Rate</p>
                  <p className="text-2xl font-bold text-green-600">
                    {Math.round((customer.confirmed_bookings / customer.total_bookings) * 100)}%
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white shadow rounded-lg">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">Quick Actions</h3>
            </div>
            <div className="p-6 space-y-3">
              <button className="w-full text-left px-4 py-3 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors">
                <span className="text-sm font-medium text-blue-900">Send Email</span>
                <p className="text-xs text-blue-700 mt-1">Contact customer directly</p>
              </button>
              
              <button className="w-full text-left px-4 py-3 bg-green-50 border border-green-200 rounded-lg hover:bg-green-100 transition-colors">
                <span className="text-sm font-medium text-green-900">Create Booking</span>
                <p className="text-xs text-green-700 mt-1">New booking for this customer</p>
              </button>
              
              <button className="w-full text-left px-4 py-3 bg-purple-50 border border-purple-200 rounded-lg hover:bg-purple-100 transition-colors">
                <span className="text-sm font-medium text-purple-900">Apply Discount</span>
                <p className="text-xs text-purple-700 mt-1">Loyalty discount or special offer</p>
              </button>
            </div>
          </div>
        </div>

        {/* Booking History */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Booking History</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Booking
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tour
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Guests
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Amount
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="relative px-6 py-3">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {bookings.map((booking) => (
                  <tr key={booking.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">#{booking.id}</div>
                      <div className="text-sm text-gray-500">
                        {new Date(booking.created_at).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{booking.tour_name}</div>
                      <div className="text-sm text-gray-500">{booking.boat_name}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center text-sm text-gray-900">
                        <Calendar className="h-4 w-4 mr-1" />
                        {new Date(booking.departure_time).toLocaleDateString()}
                      </div>
                      <div className="flex items-center text-sm text-gray-500">
                        <Clock className="h-4 w-4 mr-1" />
                        {new Date(booking.departure_time).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {booking.number_of_guests}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      ${booking.total_amount?.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(booking.status)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <Link
                        href={`/admin/bookings/${booking.id}`}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        View Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {bookings.length === 0 && (
            <div className="text-center py-12">
              <Calendar className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p className="text-sm text-gray-500">No bookings found for this customer</p>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}