'use client';

import { useState, useEffect } from 'react';
import { Calendar, Clock, Ship, Users, Plus, Edit2, Trash2, Save, X } from 'lucide-react';

interface TourType {
  id: number;
  name: string;
  description: string;
  base_price: number;
  duration_minutes: number;
  max_capacity: number;
}

interface Boat {
  id: number;
  name: string;
  type: string;
  capacity: number;
  description: string;
}

interface TourSchedule {
  id: number;
  tour_type_id: number;
  boat_id: number;
  departure_time: string;
  return_time: string;
  available_spots: number;
  price_per_person: number;
  status: string;
  tour_type_name?: string;
  boat_name?: string;
}

interface ScheduleForm {
  tour_type_id: number;
  boat_id: number;
  departure_time: string;
  return_time: string;
  available_spots: number;
  price_per_person: number;
  status: string;
}

export default function ScheduleManagement() {
  const [schedules, setSchedules] = useState<TourSchedule[]>([]);
  const [tourTypes, setTourTypes] = useState<TourType[]>([]);
  const [boats, setBoats] = useState<Boat[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<TourSchedule | null>(null);
  const [formData, setFormData] = useState<ScheduleForm>({
    tour_type_id: 0,
    boat_id: 0,
    departure_time: '',
    return_time: '',
    available_spots: 1,
    price_per_person: 0,
    status: 'SCHEDULED'
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [schedulesRes, tourTypesRes, boatsRes] = await Promise.all([
        fetch('/api/schedules'),
        fetch('/api/tour-types'),
        fetch('/api/boats')
      ]);

      const [schedulesData, tourTypesData, boatsData] = await Promise.all([
        schedulesRes.json(),
        tourTypesRes.json(),
        boatsRes.json()
      ]);

      setSchedules(schedulesData.data || []);
      setTourTypes(tourTypesData.data || []);
      setBoats(boatsData.data || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDateTime = (dateTimeStr: string) => {
    return new Date(dateTimeStr).toLocaleString();
  };

  const formatDate = (dateTimeStr: string) => {
    return new Date(dateTimeStr).toLocaleDateString();
  };

  const formatTime = (dateTimeStr: string) => {
    return new Date(dateTimeStr).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const url = editingSchedule 
        ? `/api/admin/schedules/${editingSchedule.id}`
        : '/api/admin/schedules';
      
      const method = editingSchedule ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        await fetchData();
        resetForm();
        alert(editingSchedule ? 'Schedule updated successfully!' : 'Schedule created successfully!');
      } else {
        alert('Error saving schedule. Please try again.');
      }
    } catch (error) {
      console.error('Error saving schedule:', error);
      alert('Error saving schedule. Please try again.');
    }
  };

  const handleEdit = (schedule: TourSchedule) => {
    setEditingSchedule(schedule);
    setFormData({
      tour_type_id: schedule.tour_type_id,
      boat_id: schedule.boat_id,
      departure_time: schedule.departure_time.slice(0, 16), // Format for datetime-local input
      return_time: schedule.return_time.slice(0, 16),
      available_spots: schedule.available_spots,
      price_per_person: schedule.price_per_person,
      status: schedule.status
    });
    setShowForm(true);
  };

  const handleDelete = async (scheduleId: number) => {
    if (!confirm('Are you sure you want to delete this schedule?')) return;

    try {
      const response = await fetch(`/api/admin/schedules/${scheduleId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        await fetchData();
        alert('Schedule deleted successfully!');
      } else {
        alert('Error deleting schedule. Please try again.');
      }
    } catch (error) {
      console.error('Error deleting schedule:', error);
      alert('Error deleting schedule. Please try again.');
    }
  };

  const resetForm = () => {
    setFormData({
      tour_type_id: 0,
      boat_id: 0,
      departure_time: '',
      return_time: '',
      available_spots: 1,
      price_per_person: 0,
      status: 'SCHEDULED'
    });
    setEditingSchedule(null);
    setShowForm(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading tour schedules...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Tour Schedule Management</h1>
              <p className="text-gray-600 mt-2">Manage tour schedules, set dates, assign boats, and control pricing</p>
            </div>
            <button
              onClick={() => setShowForm(true)}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add New Schedule
            </button>
          </div>
        </div>

        {/* Add/Edit Form */}
        {showForm && (
          <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              {editingSchedule ? 'Edit Schedule' : 'Add New Schedule'}
            </h2>
            
            <form onSubmit={handleFormSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tour Type *
                </label>
                <select
                  required
                  value={formData.tour_type_id}
                  onChange={(e) => setFormData(prev => ({ ...prev, tour_type_id: parseInt(e.target.value) }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value={0}>Select Tour Type</option>
                  {tourTypes.map((tourType) => (
                    <option key={tourType.id} value={tourType.id}>
                      {tourType.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Boat *
                </label>
                <select
                  required
                  value={formData.boat_id}
                  onChange={(e) => setFormData(prev => ({ ...prev, boat_id: parseInt(e.target.value) }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value={0}>Select Boat</option>
                  {boats.map((boat) => (
                    <option key={boat.id} value={boat.id}>
                      {boat.name} (Capacity: {boat.capacity})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Departure Time *
                </label>
                <input
                  type="datetime-local"
                  required
                  value={formData.departure_time}
                  onChange={(e) => setFormData(prev => ({ ...prev, departure_time: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Return Time *
                </label>
                <input
                  type="datetime-local"
                  required
                  value={formData.return_time}
                  onChange={(e) => setFormData(prev => ({ ...prev, return_time: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Available Spots *
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  value={formData.available_spots}
                  onChange={(e) => setFormData(prev => ({ ...prev, available_spots: parseInt(e.target.value) }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Price per Person (THB) *
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  value={formData.price_per_person}
                  onChange={(e) => setFormData(prev => ({ ...prev, price_per_person: parseInt(e.target.value) }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status *
                </label>
                <select
                  required
                  value={formData.status}
                  onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="SCHEDULED">Scheduled</option>
                  <option value="CONFIRMED">Confirmed</option>
                  <option value="CANCELLED">Cancelled</option>
                  <option value="COMPLETED">Completed</option>
                </select>
              </div>

              <div className="md:col-span-2 flex gap-4">
                <button
                  type="submit"
                  className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 flex items-center"
                >
                  <Save className="w-4 h-4 mr-2" />
                  {editingSchedule ? 'Update Schedule' : 'Create Schedule'}
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="bg-gray-500 text-white px-6 py-2 rounded-lg hover:bg-gray-600 flex items-center"
                >
                  <X className="w-4 h-4 mr-2" />
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Schedules List */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">Current Schedules</h2>
          </div>
          
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tour Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Boat
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date & Time
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Duration
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Spots
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Price
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {schedules.map((schedule) => (
                  <tr key={schedule.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <Calendar className="w-4 h-4 mr-2 text-gray-400" />
                        <div className="text-sm font-medium text-gray-900">
                          {schedule.tour_type_name}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <Ship className="w-4 h-4 mr-2 text-gray-400" />
                        <div className="text-sm text-gray-900">{schedule.boat_name}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        <div>{formatDate(schedule.departure_time)}</div>
                        <div className="text-gray-500">
                          {formatTime(schedule.departure_time)} - {formatTime(schedule.return_time)}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <Clock className="w-4 h-4 mr-2 text-gray-400" />
                        <div className="text-sm text-gray-900">
                          {Math.round((new Date(schedule.return_time).getTime() - new Date(schedule.departure_time).getTime()) / (1000 * 60 * 60))}h
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <Users className="w-4 h-4 mr-2 text-gray-400" />
                        <div className="text-sm text-gray-900">{schedule.available_spots}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        ฿{schedule.price_per_person.toLocaleString()}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        schedule.status === 'SCHEDULED' ? 'bg-blue-100 text-blue-800' :
                        schedule.status === 'CONFIRMED' ? 'bg-green-100 text-green-800' :
                        schedule.status === 'CANCELLED' ? 'bg-red-100 text-red-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {schedule.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleEdit(schedule)}
                          className="text-blue-600 hover:text-blue-900"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(schedule.id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}