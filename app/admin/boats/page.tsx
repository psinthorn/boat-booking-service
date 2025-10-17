'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import AdminLayout from '@/components/admin/AdminLayout';
import MobileDataTable from '@/components/ui/MobileDataTable';
import useRBAC, { PermissionGate } from '@/hooks/useRBAC';
import { Permission } from '@/lib/rbac';
import { 
  Plus, 
  Search, 
  Filter, 
  Eye, 
  Edit, 
  Trash2, 
  Download,
  Ship,
  Users,
  DollarSign,
  Calendar,
  Settings,
  AlertTriangle,
  Shield
} from 'lucide-react';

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

export default function BoatsPage() {
  const rbac = useRBAC();
  const [boats, setBoats] = useState<Boat[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [maintenanceFilter, setMaintenanceFilter] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState<{ show: boolean; boatId: number | null }>({
    show: false,
    boatId: null
  });

  useEffect(() => {
    loadBoats();
  }, []);

  const loadBoats = async () => {
    try {
      const response = await fetch('/api/admin/boats');
      if (response.ok) {
        const data = await response.json();
        setBoats(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error('Error loading boats:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (boatId: number) => {
    try {
      const response = await fetch(`/api/admin/boats/${boatId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to delete boat');
      }

      setBoats(prev => prev.filter(boat => boat.id !== boatId));
      setDeleteConfirm({ show: false, boatId: null });
      alert('Boat deleted successfully!');
    } catch (error) {
      console.error('Error deleting boat:', error);
      alert(`Failed to delete boat: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const filteredBoats = boats.filter(boat => {
    const matchesSearch = !searchTerm || 
      (boat.name && boat.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (boat.type && boat.type.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (boat.description && boat.description.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesStatus = !statusFilter || 
      (statusFilter === 'active' && boat.is_active) ||
      (statusFilter === 'inactive' && !boat.is_active);
    
    const matchesMaintenance = !maintenanceFilter || boat.maintenance_status === maintenanceFilter;
    
    return matchesSearch && matchesStatus && matchesMaintenance;
  });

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
          <div className="text-lg text-gray-600">Loading boats...</div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      {/* Delete Confirmation Modal */}
      {deleteConfirm.show && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Confirm Delete</h3>
            <p className="text-sm text-gray-500 mb-6">
              Are you sure you want to delete this boat? This action cannot be undone and may affect scheduled tours.
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setDeleteConfirm({ show: false, boatId: null })}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={() => deleteConfirm.boatId && handleDelete(deleteConfirm.boatId)}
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
        <div className="md:flex md:items-center md:justify-between">
          <div className="flex-1 min-w-0">
            <h2 className="text-2xl font-bold leading-7 text-gray-900 sm:truncate sm:text-3xl">
              Boat Management
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Manage your fleet of boats and their availability
            </p>
          </div>
          <div className="mt-4 flex md:mt-0 md:ml-4 space-x-3">
            {/* Role-based permission notice */}
            <div className="hidden lg:flex items-center px-3 py-2 text-xs text-gray-500 bg-gray-50 rounded-md">
              <Shield className="h-3 w-3 mr-1" />
              Role: {rbac.role}
            </div>
            
            <PermissionGate permission={Permission.EXPORT_DATA}>
              <button className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
                <Download className="h-4 w-4 mr-2" />
                Export
              </button>
            </PermissionGate>
            
            <PermissionGate permission={Permission.CREATE_BOAT}>
              <Link
                href="/admin/boats/new"
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Boat
              </Link>
            </PermissionGate>
            
            {/* Fallback message for users without create permission */}
            <PermissionGate 
              permission={Permission.CREATE_BOAT}
              fallback={
                <div className="inline-flex items-center px-4 py-2 text-sm text-gray-500 bg-gray-100 rounded-md">
                  <AlertTriangle className="h-4 w-4 mr-2" />
                  Read-only access
                </div>
              }
            />
          </div>
        </div>

        {/* Stats cards */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Ship className="h-6 w-6 text-gray-400" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Total Boats</dt>
                    <dd className="text-lg font-medium text-gray-900">{filteredBoats.length}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Settings className="h-6 w-6 text-gray-400" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Operational</dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {filteredBoats.filter(b => b.maintenance_status === 'OPERATIONAL').length}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Users className="h-6 w-6 text-gray-400" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Total Capacity</dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {filteredBoats.reduce((sum, boat) => sum + boat.capacity, 0)}
                    </dd>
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
                    <dt className="text-sm font-medium text-gray-500 truncate">Avg Daily Rate</dt>
                    <dd className="text-lg font-medium text-gray-900">
                      ${Math.round(filteredBoats.reduce((sum, boat) => sum + boat.daily_rate, 0) / filteredBoats.length || 0)}
                    </dd>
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
                    placeholder="Search boats by name, type, or description..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  />
                </div>
              </div>
              <div className="flex space-x-2">
                <select 
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
                >
                  <option value="">All Status</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
                <select 
                  value={maintenanceFilter}
                  onChange={(e) => setMaintenanceFilter(e.target.value)}
                  className="block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
                >
                  <option value="">All Maintenance</option>
                  <option value="OPERATIONAL">Operational</option>
                  <option value="MAINTENANCE">Maintenance</option>
                  <option value="OUT_OF_SERVICE">Out of Service</option>
                </select>
                <button 
                  onClick={() => {
                    setSearchTerm('');
                    setStatusFilter('');
                    setMaintenanceFilter('');
                  }}
                  className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                >
                  <Filter className="h-4 w-4 mr-2" />
                  Clear
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile-Responsive Data Table */}
        <MobileDataTable
          data={filteredBoats}
          columns={[
            {
              key: 'name',
              label: 'Boat Name',
              mobileLabel: 'Name',
              priority: 'high',
              sortable: true,
              render: (value: string, row: Boat) => (
                <div>
                  <div className="text-sm font-medium text-gray-900">{value}</div>
                  <div className="text-sm text-gray-500 md:hidden">{row.description}</div>
                </div>
              )
            },
            {
              key: 'type',
              label: 'Type & Capacity',
              mobileLabel: 'Type',
              priority: 'high',
              render: (value: string, row: Boat) => (
                <div>
                  <div className="text-sm text-gray-900">{value}</div>
                  <div className="text-sm text-gray-500">{row.capacity} passengers</div>
                </div>
              )
            },
            {
              key: 'daily_rate',
              label: 'Rates',
              mobileLabel: 'Rate',
              priority: 'high',
              sortable: true,
              render: (value: number, row: Boat) => (
                <div>
                  <div className="text-sm text-gray-900">${row.hourly_rate}/hr</div>
                  <div className="text-sm text-gray-500">${value}/day</div>
                </div>
              )
            },
            {
              key: 'is_active',
              label: 'Status',
              mobileLabel: 'Status',
              priority: 'medium',
              render: (value: boolean) => getStatusBadge(value)
            },
            {
              key: 'maintenance_status',
              label: 'Maintenance',
              mobileLabel: 'Maintenance',
              priority: 'medium',
              render: (value: string) => getMaintenanceBadge(value)
            },
            {
              key: 'description',
              label: 'Description',
              priority: 'low',
              className: 'hidden md:table-cell',
              render: (value: string) => (
                <div className="text-sm text-gray-500 max-w-xs truncate" title={value}>
                  {value}
                </div>
              )
            }
          ]}
          actions={(row: Boat) => (
            <div className="flex items-center justify-end space-x-2">
              {/* View action - available to all users with view permission */}
              <Link
                href={`/admin/boats/${row.id}`}
                className="text-primary-600 hover:text-primary-900 touch-target p-1"
                title="View Details"
              >
                <Eye className="h-4 w-4" />
              </Link>
              
              {/* Edit action - only for users with update permission */}
              <PermissionGate permission={Permission.UPDATE_BOAT}>
                <Link
                  href={`/admin/boats/${row.id}/edit`}
                  className="text-success-600 hover:text-success-900 touch-target p-1"
                  title="Edit Boat"
                >
                  <Edit className="h-4 w-4" />
                </Link>
              </PermissionGate>
              
              {/* Delete action - only for users with delete permission */}
              <PermissionGate permission={Permission.DELETE_BOAT}>
                <button
                  onClick={() => setDeleteConfirm({ show: true, boatId: row.id })}
                  className="text-error-600 hover:text-error-900 touch-target p-1"
                  title="Delete Boat"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </PermissionGate>
              
              {/* Maintenance action - for users with maintenance permission */}
              <PermissionGate permission={Permission.MAINTAIN_BOAT}>
                <button
                  className="text-warning-600 hover:text-warning-900 touch-target p-1"
                  title="Maintenance"
                >
                  <Settings className="h-4 w-4" />
                </button>
              </PermissionGate>
            </div>
          )}
          searchable
          exportable
          loading={loading}
          emptyMessage={
            searchTerm || statusFilter || maintenanceFilter 
              ? 'No boats match your search criteria.' 
              : 'No boats found. Get started by adding your first boat.'
          }
        />
      </div>
    </AdminLayout>
  );
}