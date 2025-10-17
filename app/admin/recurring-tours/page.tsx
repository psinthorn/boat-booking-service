'use client';

import { useState, useEffect } from 'react';
import { Calendar, Clock, Ship, Users, Plus, Edit2, Trash2, Save, X, AlertTriangle, Check } from 'lucide-react';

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

interface RecurringTourPattern {
  id: number;
  tour_type_id: number;
  boat_id: number;
  name: string;
  departure_time: string;
  return_time: string;
  available_spots: number;
  price_per_person: number;
  days_of_week: string;
  start_date: string;
  end_date?: string;
  status: string;
  tour_type_name?: string;
  boat_name?: string;
}

interface TourException {
  id: number;
  recurring_pattern_id: number;
  exception_date: string;
  reason: string;
  reason_details?: string;
  created_by?: string;
  pattern_name?: string;
}

interface PatternForm {
  tour_type_id: number;
  boat_id: number;
  name: string;
  departure_time: string;
  return_time: string;
  available_spots: number;
  price_per_person: number;
  days_of_week: string;
  start_date: string;
  end_date: string;
  status: string;
}

const DAYS_OF_WEEK = [
  { value: '1', label: 'Monday' },
  { value: '2', label: 'Tuesday' },
  { value: '3', label: 'Wednesday' },
  { value: '4', label: 'Thursday' },
  { value: '5', label: 'Friday' },
  { value: '6', label: 'Saturday' },
  { value: '7', label: 'Sunday' }
];

const EXCEPTION_REASONS = [
  { value: 'WEATHER', label: 'Weather Conditions' },
  { value: 'MAINTENANCE', label: 'Boat Maintenance' },
  { value: 'MANUAL', label: 'Manual Override' },
  { value: 'HOLIDAY', label: 'Holiday/Special Event' }
];

export default function RecurringTourManagement() {
  const [patterns, setPatterns] = useState<RecurringTourPattern[]>([]);
  const [exceptions, setExceptions] = useState<TourException[]>([]);
  const [tourTypes, setTourTypes] = useState<TourType[]>([]);
  const [boats, setBoats] = useState<Boat[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Form states
  const [showPatternForm, setShowPatternForm] = useState(false);
  const [showExceptionForm, setShowExceptionForm] = useState(false);
  const [editingPattern, setEditingPattern] = useState<RecurringTourPattern | null>(null);
  const [selectedPattern, setSelectedPattern] = useState<number | null>(null);

  // Form data
  const [patternForm, setPatternForm] = useState<PatternForm>({
    tour_type_id: 0,
    boat_id: 0,
    name: '',
    departure_time: '',
    return_time: '',
    available_spots: 0,
    price_per_person: 0,
    days_of_week: '1,2,3,4,5,6,7',
    start_date: '',
    end_date: '',
    status: 'ACTIVE'
  });

  // Exception form states
  const [selectedDates, setSelectedDates] = useState<string[]>([]);
  const [exceptionReason, setExceptionReason] = useState('WEATHER');
  const [exceptionDetails, setExceptionDetails] = useState('');

  // Calendar state
  const [currentMonth, setCurrentMonth] = useState(new Date());

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    // Handle escape key to close modals
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showExceptionForm) {
          setShowExceptionForm(false);
          setSelectedDates([]);
          setSelectedPattern(null);
          setExceptionDetails('');
        }
        if (showPatternForm) {
          setShowPatternForm(false);
          setEditingPattern(null);
          resetPatternForm();
        }
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [showExceptionForm, showPatternForm]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [patternsRes, exceptionsRes, tourTypesRes, boatsRes] = await Promise.all([
        fetch('/api/admin/recurring-patterns'),
        fetch('/api/admin/tour-exceptions'),
        fetch('/api/tour-types'),
        fetch('/api/boats')
      ]);

      const [patternsData, exceptionsData, tourTypesData, boatsData] = await Promise.all([
        patternsRes.json(),
        exceptionsRes.json(),
        tourTypesRes.json(),
        boatsRes.json()
      ]);

      if (patternsData.success) setPatterns(patternsData.data);
      if (exceptionsData.success) setExceptions(exceptionsData.data);
      if (tourTypesData.success) setTourTypes(tourTypesData.data);
      if (boatsData.success) setBoats(boatsData.data);
    } catch (error) {
      console.error('Error fetching data:', error);
      setError('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitPattern = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = editingPattern 
        ? `/api/admin/recurring-patterns/${editingPattern.id}`
        : '/api/admin/recurring-patterns';
      
      const method = editingPattern ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patternForm)
      });

      const data = await response.json();
      
      if (data.success) {
        setSuccess(data.message);
        setShowPatternForm(false);
        setEditingPattern(null);
        resetPatternForm();
        fetchData();
      } else {
        setError(data.error);
      }
    } catch (error) {
      setError('Failed to save pattern');
    }
  };

  const handleDeletePattern = async (id: number) => {
    if (!confirm('Are you sure you want to delete this recurring pattern?')) return;

    try {
      const response = await fetch(`/api/admin/recurring-patterns/${id}`, {
        method: 'DELETE'
      });

      const data = await response.json();
      
      if (data.success) {
        setSuccess(data.message);
        fetchData();
      } else {
        setError(data.error);
      }
    } catch (error) {
      setError('Failed to delete pattern');
    }
  };

  const handleAddExceptions = async () => {
    if (selectedDates.length === 0 || !selectedPattern) {
      setError('Please select dates and a pattern');
      return;
    }

    try {
      const exceptions = selectedDates.map(date => ({
        recurring_pattern_id: selectedPattern,
        exception_date: date,
        reason: exceptionReason,
        reason_details: exceptionDetails,
        created_by: 'admin'
      }));

      const response = await fetch('/api/admin/tour-exceptions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ exceptions })
      });

      const data = await response.json();
      
      if (data.success) {
        setSuccess(data.message);
        setShowExceptionForm(false);
        setSelectedDates([]);
        setExceptionDetails('');
        fetchData();
      } else {
        setError(data.error);
      }
    } catch (error) {
      setError('Failed to add exceptions');
    }
  };

  const handleDeleteException = async (id: number) => {
    try {
      const response = await fetch(`/api/admin/tour-exceptions/${id}`, {
        method: 'DELETE'
      });

      const data = await response.json();
      
      if (data.success) {
        setSuccess(data.message);
        fetchData();
      } else {
        setError(data.error);
      }
    } catch (error) {
      setError('Failed to delete exception');
    }
  };

  const resetPatternForm = () => {
    setPatternForm({
      tour_type_id: 0,
      boat_id: 0,
      name: '',
      departure_time: '',
      return_time: '',
      available_spots: 0,
      price_per_person: 0,
      days_of_week: '1,2,3,4,5,6,7',
      start_date: '',
      end_date: '',
      status: 'ACTIVE'
    });
  };

  const editPattern = (pattern: RecurringTourPattern) => {
    setEditingPattern(pattern);
    setPatternForm({
      tour_type_id: pattern.tour_type_id,
      boat_id: pattern.boat_id,
      name: pattern.name,
      departure_time: pattern.departure_time.split('T')[1] || pattern.departure_time,
      return_time: pattern.return_time.split('T')[1] || pattern.return_time,
      available_spots: pattern.available_spots,
      price_per_person: pattern.price_per_person,
      days_of_week: pattern.days_of_week,
      start_date: pattern.start_date,
      end_date: pattern.end_date || '',
      status: pattern.status
    });
    setShowPatternForm(true);
  };

  const renderCalendar = () => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDayOfMonth = new Date(year, month, 1);
    const lastDayOfMonth = new Date(year, month + 1, 0);
    const startDate = new Date(firstDayOfMonth);
    startDate.setDate(startDate.getDate() - firstDayOfMonth.getDay());

    const days = [];
    const current = new Date(startDate);

    for (let i = 0; i < 42; i++) {
      const dateStr = current.toISOString().split('T')[0];
      const isCurrentMonth = current.getMonth() === month;
      const isSelected = selectedDates.includes(dateStr);
      const isToday = dateStr === new Date().toISOString().split('T')[0];
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const isPastDate = current < today;

      days.push(
        <button
          key={dateStr}
          onClick={() => !isPastDate && toggleDateSelection(dateStr)}
          disabled={isPastDate}
          className={`
            relative h-10 w-10 text-sm font-medium rounded-lg transition-all duration-200
            ${isCurrentMonth 
              ? isPastDate 
                ? 'text-gray-300 cursor-not-allowed bg-gray-50' 
                : 'text-gray-900 hover:bg-gray-100' 
              : 'text-gray-400 cursor-not-allowed'
            }
            ${isSelected 
              ? 'bg-blue-600 text-white shadow-md hover:bg-blue-700 ring-2 ring-blue-200' 
              : isCurrentMonth && !isPastDate 
                ? 'hover:bg-blue-50 hover:text-blue-600' 
                : ''
            }
            ${isToday && !isSelected 
              ? 'ring-2 ring-blue-300 bg-blue-50 text-blue-600 font-semibold' 
              : ''
            }
            ${!isCurrentMonth ? 'opacity-30' : ''}
          `}
        >
          {current.getDate()}
          {isToday && (
            <div className="absolute bottom-0.5 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-current rounded-full"></div>
          )}
        </button>
      );

      current.setDate(current.getDate() + 1);
    }

    return days;
  };

  const toggleDateSelection = (dateStr: string) => {
    setSelectedDates(prev => 
      prev.includes(dateStr) 
        ? prev.filter(d => d !== dateStr)
        : [...prev, dateStr]
    );
  };

  const formatDaysOfWeek = (daysStr: string) => {
    const days = daysStr.split(',').map(d => parseInt(d));
    return DAYS_OF_WEEK
      .filter(day => days.includes(parseInt(day.value)))
      .map(day => day.label.slice(0, 3))
      .join(', ');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-6 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Recurring Tour Management</h1>
          <p className="text-gray-600 mt-2">Create daily tour patterns and manage exceptions for weather or maintenance</p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setShowPatternForm(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow-sm transition-colors duration-200 font-medium"
          >
            <Plus className="h-4 w-4" />
            New Pattern
          </button>
          <button
            onClick={() => setShowExceptionForm(true)}
            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow-sm transition-colors duration-200 font-medium"
          >
            <AlertTriangle className="h-4 w-4" />
            Add Exceptions
          </button>
        </div>
      </div>

      {/* Success/Error Messages */}
      {success && (
        <div className="mb-6 p-4 bg-green-100 border border-green-400 text-green-700 rounded-lg">
          {success}
          <button 
            onClick={() => setSuccess(null)}
            className="float-right text-green-500 hover:text-green-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {error && (
        <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
          {error}
          <button 
            onClick={() => setError(null)}
            className="float-right text-red-500 hover:text-red-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Recurring Patterns Table */}
      <div className="bg-white rounded-xl shadow-sm mb-8 border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-800">Recurring Tour Patterns</h2>
          <p className="text-gray-600 text-sm mt-1">Daily tour schedules that automatically repeat based on your configuration</p>
        </div>
        {patterns.length === 0 ? (
          <div className="p-12 text-center">
            <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No recurring patterns yet</h3>
            <p className="text-gray-600 mb-6">Create your first recurring tour pattern to get started with automated scheduling.</p>
            <button
              onClick={() => setShowPatternForm(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 mx-auto"
            >
              <Plus className="h-4 w-4" />
              Create Pattern
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Pattern</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tour Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Boat</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Schedule</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Days</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Capacity</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Price</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {patterns.map((pattern) => (
                <tr key={pattern.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-gray-900">{pattern.name}</div>
                    <div className="text-sm text-gray-500">
                      {pattern.start_date} {pattern.end_date && `- ${pattern.end_date}`}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">{pattern.tour_type_name}</td>
                  <td className="px-6 py-4 text-sm text-gray-900">{pattern.boat_name}</td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-900">
                      {pattern.departure_time.split('T')[1] || pattern.departure_time} - {pattern.return_time.split('T')[1] || pattern.return_time}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {formatDaysOfWeek(pattern.days_of_week)}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">{pattern.available_spots}</td>
                  <td className="px-6 py-4 text-sm text-gray-900">฿{pattern.price_per_person}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      pattern.status === 'ACTIVE' ? 'bg-green-100 text-green-800' :
                      pattern.status === 'INACTIVE' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {pattern.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => editPattern(pattern)}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDeletePattern(pattern.id)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        )}
      </div>

      {/* Exceptions Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-800">Tour Exceptions</h2>
          <p className="text-gray-600 text-sm mt-1">Specific dates when tours are cancelled or unavailable</p>
        </div>
        {exceptions.length === 0 ? (
          <div className="p-12 text-center">
            <AlertTriangle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No exceptions set</h3>
            <p className="text-gray-600 mb-6">Add exceptions for weather, maintenance, or other reasons when tours can't operate.</p>
            <button
              onClick={() => setShowExceptionForm(true)}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 mx-auto"
            >
              <AlertTriangle className="h-4 w-4" />
              Add Exception
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Pattern</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Reason</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Details</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {exceptions.map((exception) => (
                <tr key={exception.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm text-gray-900">{exception.exception_date}</td>
                  <td className="px-6 py-4 text-sm text-gray-900">{exception.pattern_name}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      exception.reason === 'WEATHER' ? 'bg-blue-100 text-blue-800' :
                      exception.reason === 'MAINTENANCE' ? 'bg-orange-100 text-orange-800' :
                      exception.reason === 'MANUAL' ? 'bg-purple-100 text-purple-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {exception.reason}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">{exception.reason_details}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    <button
                      onClick={() => handleDeleteException(exception.id)}
                      className="text-red-600 hover:text-red-800"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        )}
      </div>

      {/* Pattern Form Modal */}
      {showPatternForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold">
                {editingPattern ? 'Edit Recurring Pattern' : 'Add Recurring Pattern'}
              </h3>
            </div>
            <form onSubmit={handleSubmitPattern} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Pattern Name</label>
                  <input
                    type="text"
                    value={patternForm.name}
                    onChange={(e) => setPatternForm({...patternForm, name: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                  <select
                    value={patternForm.status}
                    onChange={(e) => setPatternForm({...patternForm, status: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="ACTIVE">Active</option>
                    <option value="INACTIVE">Inactive</option>
                    <option value="ARCHIVED">Archived</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tour Type</label>
                  <select
                    value={patternForm.tour_type_id}
                    onChange={(e) => setPatternForm({...patternForm, tour_type_id: parseInt(e.target.value)})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Select Tour Type</option>
                    {tourTypes.map(type => (
                      <option key={type.id} value={type.id}>{type.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Boat</label>
                  <select
                    value={patternForm.boat_id}
                    onChange={(e) => setPatternForm({...patternForm, boat_id: parseInt(e.target.value)})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Select Boat</option>
                    {boats.map(boat => (
                      <option key={boat.id} value={boat.id}>{boat.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Departure Time</label>
                  <input
                    type="time"
                    value={patternForm.departure_time}
                    onChange={(e) => setPatternForm({...patternForm, departure_time: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Return Time</label>
                  <input
                    type="time"
                    value={patternForm.return_time}
                    onChange={(e) => setPatternForm({...patternForm, return_time: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Available Spots</label>
                  <input
                    type="number"
                    value={patternForm.available_spots}
                    onChange={(e) => setPatternForm({...patternForm, available_spots: parseInt(e.target.value)})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    min="1"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Price per Person (฿)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={patternForm.price_per_person}
                    onChange={(e) => setPatternForm({...patternForm, price_per_person: parseFloat(e.target.value)})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    min="0"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Days of Week</label>
                <div className="grid grid-cols-7 gap-2">
                  {DAYS_OF_WEEK.map(day => {
                    const isSelected = patternForm.days_of_week.split(',').includes(day.value);
                    return (
                      <button
                        key={day.value}
                        type="button"
                        onClick={() => {
                          const days = patternForm.days_of_week.split(',').filter(d => d);
                          const newDays = isSelected 
                            ? days.filter(d => d !== day.value)
                            : [...days, day.value];
                          setPatternForm({...patternForm, days_of_week: newDays.join(',')});
                        }}
                        className={`p-2 text-sm rounded border ${
                          isSelected 
                            ? 'bg-blue-500 text-white border-blue-500' 
                            : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                        }`}
                      >
                        {day.label.slice(0, 3)}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                  <input
                    type="date"
                    value={patternForm.start_date}
                    onChange={(e) => setPatternForm({...patternForm, start_date: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">End Date (Optional)</label>
                  <input
                    type="date"
                    value={patternForm.end_date}
                    onChange={(e) => setPatternForm({...patternForm, end_date: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowPatternForm(false);
                    setEditingPattern(null);
                    resetPatternForm();
                  }}
                  className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 flex items-center gap-2"
                >
                  <Save className="h-4 w-4" />
                  {editingPattern ? 'Update Pattern' : 'Create Pattern'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Exception Form Modal */}
      {showExceptionForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-4xl w-full max-h-[95vh] overflow-hidden shadow-2xl">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">Add Tour Exceptions</h3>
                  <p className="text-sm text-gray-600 mt-1">Mark specific dates when tours won't be available</p>
                </div>
                <button
                  onClick={() => {
                    setShowExceptionForm(false);
                    setSelectedDates([]);
                    setSelectedPattern(null);
                    setExceptionDetails('');
                  }}
                  className="text-gray-400 hover:text-gray-600 transition-colors duration-200"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>
            </div>

            {/* Modal Content */}
            <div className="p-6 overflow-y-auto max-h-[calc(95vh-140px)]">
              <div className="space-y-6">
                {/* Pattern Selection */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Recurring Pattern <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={selectedPattern || ''}
                      onChange={(e) => setSelectedPattern(parseInt(e.target.value))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      required
                    >
                      <option value="">Select a tour pattern</option>
                      {patterns.map(pattern => (
                        <option key={pattern.id} value={pattern.id}>
                          {pattern.name} ({pattern.tour_type_name} - {pattern.boat_name})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Exception Reason <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={exceptionReason}
                      onChange={(e) => setExceptionReason(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      {EXCEPTION_REASONS.map(reason => (
                        <option key={reason.value} value={reason.value}>{reason.label}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Additional Details */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Additional Details</label>
                  <textarea
                    value={exceptionDetails}
                    onChange={(e) => setExceptionDetails(e.target.value)}
                    placeholder="Optional: Add more details about why these dates are not available..."
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                  />
                </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Select Exception Dates
                </label>
                <div className="bg-white border border-gray-300 rounded-xl shadow-sm p-6">
                  {/* Calendar Header */}
                  <div className="flex justify-between items-center mb-6">
                    <button
                      type="button"
                      onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))}
                      className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200 text-gray-600 hover:text-gray-800"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                      </svg>
                    </button>
                    <h4 className="text-lg font-semibold text-gray-900">
                      {currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                    </h4>
                    <button
                      type="button"
                      onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))}
                      className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200 text-gray-600 hover:text-gray-800"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </button>
                  </div>

                  {/* Quick Date Selection */}
                  <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                    <p className="text-sm font-medium text-gray-700 mb-3">Quick Selection:</p>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          // Select all remaining days in current month
                          const year = currentMonth.getFullYear();
                          const month = currentMonth.getMonth();
                          const today = new Date();
                          const lastDay = new Date(year, month + 1, 0).getDate();
                          const newDates = [];
                          
                          for (let day = Math.max(1, today.getDate()); day <= lastDay; day++) {
                            const date = new Date(year, month, day);
                            const todayCompare = new Date();
                            todayCompare.setHours(0, 0, 0, 0);
                            if (date >= todayCompare) {
                              newDates.push(date.toISOString().split('T')[0]);
                            }
                          }
                          setSelectedDates(newDates);
                        }}
                        className="px-3 py-1.5 text-sm bg-white border border-gray-300 rounded-md hover:bg-gray-50 text-gray-700"
                      >
                        Rest of Month
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          // Select next 7 days
                          const newDates = [];
                          const today = new Date();
                          for (let i = 0; i < 7; i++) {
                            const date = new Date(today);
                            date.setDate(today.getDate() + i);
                            newDates.push(date.toISOString().split('T')[0]);
                          }
                          setSelectedDates(newDates);
                        }}
                        className="px-3 py-1.5 text-sm bg-white border border-gray-300 rounded-md hover:bg-gray-50 text-gray-700"
                      >
                        Next 7 Days
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          // Select all weekends in current month
                          const year = currentMonth.getFullYear();
                          const month = currentMonth.getMonth();
                          const lastDay = new Date(year, month + 1, 0).getDate();
                          const newDates = [];
                          
                          for (let day = 1; day <= lastDay; day++) {
                            const date = new Date(year, month, day);
                            const dayOfWeek = date.getDay();
                            const todayCompare = new Date();
                            todayCompare.setHours(0, 0, 0, 0);
                            if ((dayOfWeek === 0 || dayOfWeek === 6) && date >= todayCompare) {
                              newDates.push(date.toISOString().split('T')[0]);
                            }
                          }
                          setSelectedDates(newDates);
                        }}
                        className="px-3 py-1.5 text-sm bg-white border border-gray-300 rounded-md hover:bg-gray-50 text-gray-700"
                      >
                        Weekends
                      </button>
                    </div>
                  </div>

                  {/* Calendar Grid */}
                  <div className="mb-4">
                    {/* Day Headers */}
                    <div className="grid grid-cols-7 gap-1 mb-3">
                      {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                        <div key={day} className="h-10 flex items-center justify-center text-sm font-semibold text-gray-500 uppercase tracking-wide">
                          {day}
                        </div>
                      ))}
                    </div>

                    {/* Calendar Days */}
                    <div className="grid grid-cols-7 gap-1">
                      {renderCalendar()}
                    </div>
                  </div>

                  {/* Calendar Legend */}
                  <div className="flex items-center justify-center gap-6 text-xs text-gray-500 pt-4 border-t border-gray-100">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-blue-600 rounded"></div>
                      <span>Selected</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-blue-50 border-2 border-blue-300 rounded"></div>
                      <span>Today</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-gray-100 rounded"></div>
                      <span>Past dates</span>
                    </div>
                  </div>
                </div>

                {/* Selected Dates Summary */}
                {selectedDates.length > 0 && (
                  <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-sm font-medium text-blue-900">
                        Selected Dates ({selectedDates.length})
                      </p>
                      <button
                        type="button"
                        onClick={() => setSelectedDates([])}
                        className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                      >
                        Clear All
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto">
                      {selectedDates.sort().map(date => (
                        <span key={date} className="inline-flex items-center px-3 py-1 bg-white text-blue-800 text-sm font-medium rounded-full shadow-sm border border-blue-200">
                          {new Date(date).toLocaleDateString('en-US', { 
                            month: 'short', 
                            day: 'numeric',
                            year: new Date(date).getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined
                          })}
                          <button
                            type="button"
                            onClick={() => toggleDateSelection(date)}
                            className="ml-2 text-blue-600 hover:text-blue-800 hover:bg-blue-100 rounded-full p-0.5 transition-colors duration-200"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex items-center justify-between">
              <div className="text-sm text-gray-600">
                {selectedDates.length === 0 ? (
                  "Select dates from the calendar above"
                ) : selectedPattern ? (
                  `Ready to add ${selectedDates.length} exception${selectedDates.length !== 1 ? 's' : ''}`
                ) : (
                  "Please select a tour pattern"
                )}
              </div>
              
              <div className="flex items-center space-x-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowExceptionForm(false);
                    setSelectedDates([]);
                    setSelectedPattern(null);
                    setExceptionDetails('');
                  }}
                  className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500 transition-colors duration-200"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleAddExceptions}
                  disabled={selectedDates.length === 0 || !selectedPattern}
                  className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:bg-gray-400 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-red-500 transition-colors duration-200 flex items-center gap-2 font-medium"
                >
                  <AlertTriangle className="h-4 w-4" />
                  Add Exception{selectedDates.length !== 1 ? 's' : ''}
                  {selectedDates.length > 0 && (
                    <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
                      {selectedDates.length}
                    </span>
                  )}
                </button>
              </div>
            </div>
          </div>
          </div>
        </div>
      )}
    </div>
  );
}