'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import AdminLayout from '@/components/admin/AdminLayout';
import { ArrowLeft, Save, X } from 'lucide-react';
import Link from 'next/link';

interface Boat {
  id: number;
  name: string;
  type: string;
  capacity: number;
  description: string;
  amenities: string;
  hourly_rate: number;
  daily_rate: number;
  is_active: boolean;
  maintenance_status: 'OPERATIONAL' | 'MAINTENANCE' | 'OUT_OF_SERVICE';
  created_at: string;
  updated_at: string;
}

export default function EditBoatPage() {
  const params = useParams();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [boat, setBoat] = useState<Boat | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    type: '',
    capacity: '',
    description: '',
    amenities: '',
    hourly_rate: '',
    daily_rate: '',
    is_active: true,
    maintenance_status: 'OPERATIONAL' as 'OPERATIONAL' | 'MAINTENANCE' | 'OUT_OF_SERVICE'
  });

  useEffect(() => {
    if (params.id) {
      loadBoat();
    }
  }, [params.id]);

  const loadBoat = async () => {
    try {
      const response = await fetch(`/api/admin/boats/${params.id}`);
      if (response.ok) {
        const boatData = await response.json();
        setBoat(boatData);
        setFormData({
          name: boatData.name || '',
          type: boatData.type || '',
          capacity: boatData.capacity?.toString() || '',
          description: boatData.description || '',
          amenities: boatData.amenities || '',
          hourly_rate: boatData.hourly_rate?.toString() || '',
          daily_rate: boatData.daily_rate?.toString() || '',
          is_active: boatData.is_active,
          maintenance_status: boatData.maintenance_status || 'OPERATIONAL'
        });
      } else {
        throw new Error('Failed to load boat');
      }
    } catch (error) {
      console.error('Error loading boat:', error);
      alert('Failed to load boat details');
      router.push('/admin/boats');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    
    if (type === 'checkbox') {
      const checkbox = e.target as HTMLInputElement;
      setFormData(prev => ({
        ...prev,
        [name]: checkbox.checked
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const response = await fetch(`/api/admin/boats/${params.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          capacity: parseInt(formData.capacity) || 0,
          hourly_rate: parseFloat(formData.hourly_rate) || 0,
          daily_rate: parseFloat(formData.daily_rate) || 0,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to update boat');
      }

      alert('Boat updated successfully!');
      router.push('/admin/boats');
    } catch (error) {
      console.error('Error updating boat:', error);
      alert(`Failed to update boat: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-lg text-gray-600">Loading boat details...</div>
        </div>
      </AdminLayout>
    );
  }

  if (!boat) {
    return (
      <AdminLayout>
        <div className="text-center py-12">
          <h3 className="text-lg font-medium text-gray-900">Boat not found</h3>
          <Link href="/admin/boats" className="mt-4 text-blue-600 hover:text-blue-500">
            Return to boats list
          </Link>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Page header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link
              href="/admin/boats"
              className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-gray-700"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Boats
            </Link>
          </div>
        </div>

        <div className="md:flex md:items-center md:justify-between">
          <div className="flex-1 min-w-0">
            <h2 className="text-2xl font-bold leading-7 text-gray-900 sm:truncate sm:text-3xl">
              Edit Boat: {boat.name}
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Update boat information and settings
            </p>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="bg-white shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-2">
                {/* Boat Name */}
                <div className="sm:col-span-2">
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                    Boat Name *
                  </label>
                  <div className="mt-1">
                    <input
                      type="text"
                      name="name"
                      id="name"
                      required
                      value={formData.name}
                      onChange={handleInputChange}
                      className="shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md"
                      placeholder="Enter boat name"
                    />
                  </div>
                </div>

                {/* Boat Type */}
                <div>
                  <label htmlFor="type" className="block text-sm font-medium text-gray-700">
                    Boat Type *
                  </label>
                  <div className="mt-1">
                    <select
                      name="type"
                      id="type"
                      required
                      value={formData.type}
                      onChange={handleInputChange}
                      className="shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md"
                    >
                      <option value="">Select boat type</option>
                      <option value="Speedboat">Speedboat</option>
                      <option value="Yacht">Yacht</option>
                      <option value="Sailboat">Sailboat</option>
                      <option value="Catamaran">Catamaran</option>
                      <option value="Pontoon">Pontoon</option>
                      <option value="Fishing Boat">Fishing Boat</option>
                      <option value="Motor Boat">Motor Boat</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                {/* Capacity */}
                <div>
                  <label htmlFor="capacity" className="block text-sm font-medium text-gray-700">
                    Capacity (passengers) *
                  </label>
                  <div className="mt-1">
                    <input
                      type="number"
                      name="capacity"
                      id="capacity"
                      required
                      min="1"
                      value={formData.capacity}
                      onChange={handleInputChange}
                      className="shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md"
                      placeholder="Enter maximum capacity"
                    />
                  </div>
                </div>

                {/* Hourly Rate */}
                <div>
                  <label htmlFor="hourly_rate" className="block text-sm font-medium text-gray-700">
                    Hourly Rate ($) *
                  </label>
                  <div className="mt-1">
                    <input
                      type="number"
                      name="hourly_rate"
                      id="hourly_rate"
                      required
                      min="0"
                      step="0.01"
                      value={formData.hourly_rate}
                      onChange={handleInputChange}
                      className="shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md"
                      placeholder="0.00"
                    />
                  </div>
                </div>

                {/* Daily Rate */}
                <div>
                  <label htmlFor="daily_rate" className="block text-sm font-medium text-gray-700">
                    Daily Rate ($) *
                  </label>
                  <div className="mt-1">
                    <input
                      type="number"
                      name="daily_rate"
                      id="daily_rate"
                      required
                      min="0"
                      step="0.01"
                      value={formData.daily_rate}
                      onChange={handleInputChange}
                      className="shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md"
                      placeholder="0.00"
                    />
                  </div>
                </div>

                {/* Description */}
                <div className="sm:col-span-2">
                  <label htmlFor="description" className="block text-sm font-medium text-gray-700">
                    Description
                  </label>
                  <div className="mt-1">
                    <textarea
                      name="description"
                      id="description"
                      rows={3}
                      value={formData.description}
                      onChange={handleInputChange}
                      className="shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md"
                      placeholder="Enter boat description"
                    />
                  </div>
                </div>

                {/* Amenities */}
                <div className="sm:col-span-2">
                  <label htmlFor="amenities" className="block text-sm font-medium text-gray-700">
                    Amenities
                  </label>
                  <div className="mt-1">
                    <textarea
                      name="amenities"
                      id="amenities"
                      rows={2}
                      value={formData.amenities}
                      onChange={handleInputChange}
                      className="shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md"
                      placeholder="List amenities (e.g., WiFi, Sound system, GPS, etc.)"
                    />
                  </div>
                </div>

                {/* Maintenance Status */}
                <div>
                  <label htmlFor="maintenance_status" className="block text-sm font-medium text-gray-700">
                    Maintenance Status *
                  </label>
                  <div className="mt-1">
                    <select
                      name="maintenance_status"
                      id="maintenance_status"
                      required
                      value={formData.maintenance_status}
                      onChange={handleInputChange}
                      className="shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md"
                    >
                      <option value="OPERATIONAL">Operational</option>
                      <option value="MAINTENANCE">Under Maintenance</option>
                      <option value="OUT_OF_SERVICE">Out of Service</option>
                    </select>
                  </div>
                </div>

                {/* Active Status */}
                <div className="flex items-center">
                  <div className="flex items-center h-5">
                    <input
                      id="is_active"
                      name="is_active"
                      type="checkbox"
                      checked={formData.is_active}
                      onChange={handleInputChange}
                      className="focus:ring-blue-500 h-4 w-4 text-blue-600 border-gray-300 rounded"
                    />
                  </div>
                  <div className="ml-3 text-sm">
                    <label htmlFor="is_active" className="font-medium text-gray-700">
                      Active
                    </label>
                    <p className="text-gray-500">This boat is available for booking</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Form actions */}
          <div className="flex justify-end space-x-3">
            <Link
              href="/admin/boats"
              className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <X className="h-4 w-4 inline mr-2" />
              Cancel
            </Link>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
            >
              {saving ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Updating...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  Update Boat
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
}