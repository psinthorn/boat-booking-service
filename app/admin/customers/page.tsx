import AdminLayout from '@/components/admin/AdminLayout';
import { query } from '@/lib/db';
import { Search, Filter, Download, Eye, Edit, Mail, Phone, User, Calendar, DollarSign, MapPin } from 'lucide-react';
import Link from 'next/link';

async function getCustomersData() {
  try {
    const customersResult = await query(`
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
      GROUP BY c.email, c.name, c.phone
      ORDER BY total_spent DESC
    `);

    return {
      customers: customersResult.rows as Array<{
        customer_name: string;
        customer_email: string;
        customer_phone?: string;
        total_bookings: number;
        total_spent: number;
        first_booking: string;
        last_booking: string;
        avg_booking_value: number;
        confirmed_bookings: number;
        cancelled_bookings: number;
      }>
    };
  } catch (error) {
    console.error('Error fetching customers:', error);
    return {
      customers: []
    };
  }
}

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

export default async function CustomersPage() {
  const { customers } = await getCustomersData();

  const totalCustomers = customers.length;
  const totalRevenue = customers.reduce((sum: number, customer) => sum + (customer.total_spent || 0), 0);
  const avgBookingValue = customers.reduce((sum: number, customer) => sum + (customer.avg_booking_value || 0), 0) / customers.length || 0;
  const vipCustomers = customers.filter((customer) => getCustomerType(customer.total_bookings, customer.total_spent).type === 'VIP').length;

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Page header */}
        <div className="md:flex md:items-center md:justify-between">
          <div className="flex-1 min-w-0">
            <h2 className="text-2xl font-bold leading-7 text-gray-900 sm:truncate sm:text-3xl">
              Customer Management
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Manage customer relationships and view booking history
            </p>
          </div>
          <div className="mt-4 flex space-x-3 md:mt-0 md:ml-4">
            <button className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
              <Download className="h-4 w-4 mr-2" />
              Export
            </button>
            <button className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700">
              <Mail className="h-4 w-4 mr-2" />
              Send Newsletter
            </button>
          </div>
        </div>

        {/* Stats cards */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <User className="h-6 w-6 text-gray-400" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Total Customers</dt>
                    <dd className="text-lg font-medium text-gray-900">{totalCustomers}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <DollarSign className="h-6 w-6 text-gray-400" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Total Revenue</dt>
                    <dd className="text-lg font-medium text-gray-900">${totalRevenue.toLocaleString()}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Calendar className="h-6 w-6 text-gray-400" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Avg Booking Value</dt>
                    <dd className="text-lg font-medium text-gray-900">${Math.round(avgBookingValue).toLocaleString()}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <MapPin className="h-6 w-6 text-gray-400" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">VIP Customers</dt>
                    <dd className="text-lg font-medium text-gray-900">{vipCustomers}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Filters and search */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search customers by name, email, or phone..."
                    className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  />
                </div>
              </div>
              <div className="flex space-x-2">
                <select className="block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md">
                  <option>All Types</option>
                  <option>VIP</option>
                  <option>Regular</option>
                  <option>Returning</option>
                  <option>New</option>
                </select>
                <select className="block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md">
                  <option>Sort by</option>
                  <option>Total Spent</option>
                  <option>Total Bookings</option>
                  <option>Last Booking</option>
                  <option>Name</option>
                </select>
                <button className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
                  <Filter className="h-4 w-4 mr-2" />
                  Filter
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Customers table */}
        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          <div className="px-4 py-5 sm:px-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900">Customer List</h3>
            <p className="mt-1 max-w-2xl text-sm text-gray-500">
              Complete list of customers with booking history and contact information.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Customer
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Bookings
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Total Spent
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Avg Value
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Last Booking
                  </th>
                  <th className="relative px-6 py-3">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {customers.map((customer, index: number) => {
                  const customerType = getCustomerType(customer.total_bookings, customer.total_spent);
                  return (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10">
                            <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center">
                              <User className="h-6 w-6 text-gray-600" />
                            </div>
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {customer.customer_name}
                            </div>
                            <div className="text-sm text-gray-500 flex items-center">
                              <Mail className="h-3 w-3 mr-1" />
                              {customer.customer_email}
                            </div>
                            {customer.customer_phone && (
                              <div className="text-sm text-gray-500 flex items-center">
                                <Phone className="h-3 w-3 mr-1" />
                                {customer.customer_phone}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${customerType.color}`}>
                          {customerType.type}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {customer.total_bookings} total
                        </div>
                        <div className="text-sm text-gray-500">
                          {customer.confirmed_bookings} confirmed, {customer.cancelled_bookings} cancelled
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        ${customer.total_spent?.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        ${Math.round(customer.avg_booking_value || 0).toLocaleString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {new Date(customer.last_booking).toLocaleDateString()}
                        </div>
                        <div className="text-sm text-gray-500">
                          First: {new Date(customer.first_booking).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex space-x-2">
                          <Link
                            href={`/admin/customers/${encodeURIComponent(customer.customer_email)}`}
                            className="text-blue-600 hover:text-blue-900"
                          >
                            <Eye className="h-4 w-4" />
                          </Link>
                          <button className="text-gray-600 hover:text-gray-900">
                            <Edit className="h-4 w-4" />
                          </button>
                          <button className="text-green-600 hover:text-green-900">
                            <Mail className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {customers.length === 0 && (
            <div className="text-center py-12">
              <User className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p className="text-sm text-gray-500">No customers found</p>
              <p className="text-xs text-gray-400 mt-1">
                Customer data will appear here once bookings are made
              </p>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}