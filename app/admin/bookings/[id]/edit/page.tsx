'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import AdminLayout from '@/components/admin/AdminLayout';
import { ArrowLeft, Save, X } from 'lucide-react';
import Link from 'next/link';

interface BookingEditProps {
  params: {
    id: string;
  };
}

interface BookingData {
  id: number;
  customer_name: string;
  customer_email: string;
  customer_phone?: string;
  number_of_guests: number;
  special_requests?: string;
  status: string;
  payment_status: string;
  total_amount: number;
  tour_name: string;
  departure_time: string;
}

export default function BookingEditPage({ params }: BookingEditProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [booking, setBooking] = useState<BookingData | null>(null);
  const [formData, setFormData] = useState({
    customer_name: '',
    customer_email: '',
    customer_phone: '',
    number_of_guests: 1,
    special_requests: '',
    status: 'pending',
    payment_status: 'pending',
    total_amount: 0
  });

  useEffect(() => {
    fetchBooking();
  }, [params.id]);

  const fetchBooking = async () => {
    try {
      const response = await fetch(`/api/admin/bookings/${params.id}`);
      if (!response.ok) throw new Error('Failed to fetch booking');
      
      const bookingData = await response.json();
      setBooking(bookingData);
      setFormData({
        customer_name: bookingData.customer_name || '',
        customer_email: bookingData.customer_email || '',
        customer_phone: bookingData.customer_phone || '',
        number_of_guests: bookingData.number_of_guests || 1,
        special_requests: bookingData.special_requests || '',
        status: bookingData.status || 'pending',
        payment_status: bookingData.payment_status || 'pending',
        total_amount: bookingData.total_amount || 0
      });
    } catch (error) {
      console.error('Error fetching booking:', error);
      alert('Failed to load booking details');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const response = await fetch(`/api/admin/bookings/${params.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error('Failed to update booking');
      }

      alert('Booking updated successfully!');
      router.push(`/admin/bookings/${params.id}`);
    } catch (error) {
      console.error('Error updating booking:', error);
      alert('Failed to update booking. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'number_of_guests' || name === 'total_amount' ? Number(value) : value
    }));
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-lg text-gray-600">Loading booking details...</div>
        </div>
      </AdminLayout>
    );
  }

  if (!booking) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-lg text-red-600">Booking not found</div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link
              href={`/admin/bookings/${params.id}`}
              className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-gray-700"
            >
              <ArrowLeft className="h-4 w-4 mr-1" />
              Back to Booking Details
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Edit Booking #{booking.id}</h1>
              <p className="text-sm text-gray-500">
                Tour: {booking.tour_name}
              </p>
            </div>
          </div>
        </div>

        {/* Edit Form */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Booking Information</h3>
          </div>
          
          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              {/* Customer Name */}
              <div>
                <label htmlFor="customer_name" className="block text-sm font-medium text-gray-700">
                  Customer Name *
                </label>
                <input
                  type="text"
                  name="customer_name"
                  id="customer_name"
                  required
                  value={formData.customer_name}
                  onChange={handleInputChange}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              {/* Customer Email */}
              <div>
                <label htmlFor="customer_email" className="block text-sm font-medium text-gray-700">
                  Email Address *
                </label>
                <input
                  type="email"
                  name="customer_email"
                  id="customer_email"
                  required
                  value={formData.customer_email}
                  onChange={handleInputChange}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              {/* Customer Phone */}
              <div>
                <label htmlFor="customer_phone" className="block text-sm font-medium text-gray-700">
                  Phone Number
                </label>
                <input
                  type="tel"
                  name="customer_phone"
                  id="customer_phone"
                  value={formData.customer_phone}
                  onChange={handleInputChange}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              {/* Number of Guests */}
              <div>
                <label htmlFor="number_of_guests" className="block text-sm font-medium text-gray-700">
                  Number of Guests *
                </label>
                <input
                  type="number"
                  name="number_of_guests"
                  id="number_of_guests"
                  min="1"
                  required
                  value={formData.number_of_guests}
                  onChange={handleInputChange}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              {/* Booking Status */}
              <div>
                <label htmlFor="status" className="block text-sm font-medium text-gray-700">
                  Booking Status *
                </label>
                <select
                  name="status"
                  id="status"
                  required
                  value={formData.status}
                  onChange={handleInputChange}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="cancelled">Cancelled</option>
                  <option value="completed">Completed</option>
                </select>
              </div>

              {/* Payment Status */}
              <div>
                <label htmlFor="payment_status" className="block text-sm font-medium text-gray-700">
                  Payment Status *
                </label>
                <select
                  name="payment_status"
                  id="payment_status"
                  required
                  value={formData.payment_status}
                  onChange={handleInputChange}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="pending">Pending</option>
                  <option value="paid">Paid</option>
                  <option value="failed">Failed</option>
                  <option value="refunded">Refunded</option>
                </select>
              </div>

              {/* Total Amount */}
              <div>
                <label htmlFor="total_amount" className="block text-sm font-medium text-gray-700">
                  Total Amount ($) *
                </label>
                <input
                  type="number"
                  name="total_amount"
                  id="total_amount"
                  min="0"
                  step="0.01"
                  required
                  value={formData.total_amount}
                  onChange={handleInputChange}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>

            {/* Special Requests */}
            <div>
              <label htmlFor="special_requests" className="block text-sm font-medium text-gray-700">
                Special Requests
              </label>
              <textarea
                name="special_requests"
                id="special_requests"
                rows={4}
                value={formData.special_requests}
                onChange={handleInputChange}
                className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Any special requests or notes for this booking..."
              />
            </div>

            {/* Form Actions */}
            <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
              <Link
                href={`/admin/bookings/${params.id}`}
                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
              >
                <X className="h-4 w-4 mr-2" />
                Cancel
              </Link>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Save className="h-4 w-4 mr-2" />
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </AdminLayout>
  );
}