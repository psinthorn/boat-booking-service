'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import AdminLayout from '@/components/admin/AdminLayout';
import { 
  ArrowLeft, 
  Edit, 
  Trash2, 
  Calendar,
  Users,
  DollarSign,
  Settings,
  Ship,
  Clock,
  AlertTriangle
} from 'lucide-react';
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

export default function BoatDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [boat, setBoat] = useState<Boat | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState(false);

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

  const handleDelete = async () => {
    try {
      const response = await fetch(`/api/admin/boats/${params.id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to delete boat');
      }

      alert('Boat deleted successfully!');
      router.push('/admin/boats');
    } catch (error) {
      console.error('Error deleting boat:', error);
      alert(`Failed to delete boat: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const getStatusBadge = (isActive: boolean) => {
    return (
      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
        isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
      }`}>
        {isActive ? 'Active' : 'Inactive'}
      </span>
    );
  };

  const getMaintenanceBadge = (status: string) => {
    const statusStyles = {
      OPERATIONAL: 'bg-green-100 text-green-800',
      MAINTENANCE: 'bg-yellow-100 text-yellow-800',
      OUT_OF_SERVICE: 'bg-red-100 text-red-800'
    };

    return (
      <span className={`inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full ${
        statusStyles[status as keyof typeof statusStyles] || 'bg-gray-100 text-gray-800'
      }`}>
        {status === 'OUT_OF_SERVICE' && <AlertTriangle className="h-3 w-3 mr-1" />}
        {status.replace('_', ' ')}
      </span>
    );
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
          <Ship className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">Boat not found</h3>
          <p className="mt-1 text-sm text-gray-500">
            The boat you're looking for doesn't exist or has been removed.
          </p>
          <div className="mt-6">
            <Link
              href="/admin/boats"
              className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Boats
            </Link>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Confirm Delete</h3>
            <p className="text-sm text-gray-500 mb-6">
              Are you sure you want to delete this boat? This action cannot be undone and may affect scheduled tours.
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setDeleteConfirm(false)}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-red-600 hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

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
          <div className="flex space-x-3">
            <Link
              href={`/admin/boats/${boat.id}/edit`}
              className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
            >
              <Edit className="h-4 w-4 mr-2" />
              Edit
            </Link>
            <button
              onClick={() => setDeleteConfirm(true)}
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Delete
            </button>
          </div>
        </div>

        <div className="md:flex md:items-center md:justify-between">
          <div className="flex-1 min-w-0">
            <h2 className="text-2xl font-bold leading-7 text-gray-900 sm:truncate sm:text-3xl">
              {boat.name}
            </h2>
            <div className="mt-1 flex flex-col sm:flex-row sm:flex-wrap sm:mt-0 sm:space-x-6">
              <div className="mt-2 flex items-center text-sm text-gray-500">
                <Ship className="flex-shrink-0 mr-1.5 h-4 w-4 text-gray-400" />
                {boat.type}
              </div>
              <div className="mt-2 flex items-center text-sm text-gray-500">
                <Users className="flex-shrink-0 mr-1.5 h-4 w-4 text-gray-400" />
                {boat.capacity} passengers
              </div>
            </div>
          </div>
        </div>

        {/* Status and Maintenance Cards */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Settings className="h-6 w-6 text-gray-400" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Status</dt>
                    <dd className="mt-1">{getStatusBadge(boat.is_active)}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <AlertTriangle className="h-6 w-6 text-gray-400" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Maintenance</dt>
                    <dd className="mt-1">{getMaintenanceBadge(boat.maintenance_status)}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Boat Details */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">Boat Information</h3>
            <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
              <div>
                <dt className="text-sm font-medium text-gray-500">Name</dt>
                <dd className="mt-1 text-sm text-gray-900">{boat.name}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Type</dt>
                <dd className="mt-1 text-sm text-gray-900">{boat.type}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Capacity</dt>
                <dd className="mt-1 text-sm text-gray-900">{boat.capacity} passengers</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Hourly Rate</dt>
                <dd className="mt-1 text-sm text-gray-900">${boat.hourly_rate}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Daily Rate</dt>
                <dd className="mt-1 text-sm text-gray-900">${boat.daily_rate}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Created</dt>
                <dd className="mt-1 text-sm text-gray-900">
                  {new Date(boat.created_at).toLocaleDateString()}
                </dd>
              </div>
              {boat.description && (
                <div className="sm:col-span-2">
                  <dt className="text-sm font-medium text-gray-500">Description</dt>
                  <dd className="mt-1 text-sm text-gray-900">{boat.description}</dd>
                </div>
              )}
              {boat.amenities && (
                <div className="sm:col-span-2">
                  <dt className="text-sm font-medium text-gray-500">Amenities</dt>
                  <dd className="mt-1 text-sm text-gray-900">{boat.amenities}</dd>
                </div>
              )}
            </dl>
          </div>
        </div>

        {/* Pricing Information */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">Pricing</h3>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center">
                  <Clock className="h-5 w-5 text-gray-400 mr-2" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">Hourly Rate</p>
                    <p className="text-2xl font-bold text-gray-900">${boat.hourly_rate}</p>
                  </div>
                </div>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center">
                  <Calendar className="h-5 w-5 text-gray-400 mr-2" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">Daily Rate</p>
                    <p className="text-2xl font-bold text-gray-900">${boat.daily_rate}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}