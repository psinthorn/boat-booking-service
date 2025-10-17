'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import AdminLayout from '@/components/admin/AdminLayout';
import { ArrowLeft, Save, X, Plus, Trash2, Upload } from 'lucide-react';
import Link from 'next/link';

interface TourFormData {
  name: string;
  slug: string;
  title: string;
  meta_description: string;
  keywords: string;
  tags: string;
  short_description: string;
  long_description: string;
  highlights: string[];
  itinerary: string;
  meeting_point: string;
  pickup_locations: string[];
  base_price: number;
  duration_minutes: number;
  activity_duration_minutes: number;
  max_capacity: number;
  min_capacity: number;
  age_requirement: string;
  fitness_level: string;
  departure_location: string;
  destination_locations: string[];
  seasonal_availability: string;
  best_time_to_visit: string;
  weather_dependency: boolean;
  certifications: string[];
  awards: string[];
  difficulty_rating: number;
  advance_booking_required: number;
  instant_confirmation: boolean;
  group_discount_available: boolean;
  private_option_available: boolean;
  is_active: boolean;
  is_featured: boolean;
  is_bestseller: boolean;
  is_new: boolean;
  sort_order: number;
  category_id: number;
}

interface Category {
  id: number;
  name: string;
  title: string;
}

export default function NewTourPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [formData, setFormData] = useState<TourFormData>({
    name: '',
    slug: '',
    title: '',
    meta_description: '',
    keywords: '',
    tags: '',
    short_description: '',
    long_description: '',
    highlights: [''],
    itinerary: '',
    meeting_point: '',
    pickup_locations: [''],
    base_price: 0,
    duration_minutes: 180,
    activity_duration_minutes: 120,
    max_capacity: 20,
    min_capacity: 1,
    age_requirement: '',
    fitness_level: 'ANY',
    departure_location: '',
    destination_locations: [''],
    seasonal_availability: '',
    best_time_to_visit: '',
    weather_dependency: false,
    certifications: [''],
    awards: [''],
    difficulty_rating: 1,
    advance_booking_required: 24,
    instant_confirmation: true,
    group_discount_available: false,
    private_option_available: false,
    is_active: true,
    is_featured: false,
    is_bestseller: false,
    is_new: true,
    sort_order: 0,
    category_id: 0
  });

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/enhanced/categories');
      if (response.ok) {
        const categoriesData = await response.json();
        setCategories(categoriesData);
        if (categoriesData.length > 0) {
          setFormData(prev => ({ ...prev, category_id: categoriesData[0].id }));
        }
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else if (type === 'number') {
      setFormData(prev => ({ ...prev, [name]: Number(value) }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
      
      // Auto-generate slug from name
      if (name === 'name') {
        setFormData(prev => ({ ...prev, slug: generateSlug(value) }));
      }
    }
  };

  const handleArrayChange = (field: keyof TourFormData, index: number, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: (prev[field] as string[]).map((item, i) => i === index ? value : item)
    }));
  };

  const addArrayItem = (field: keyof TourFormData) => {
    setFormData(prev => ({
      ...prev,
      [field]: [...(prev[field] as string[]), '']
    }));
  };

  const removeArrayItem = (field: keyof TourFormData, index: number) => {
    setFormData(prev => ({
      ...prev,
      [field]: (prev[field] as string[]).filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const submitData = {
        ...formData,
        highlights: JSON.stringify(formData.highlights.filter(h => h.trim())),
        pickup_locations: JSON.stringify(formData.pickup_locations.filter(l => l.trim())),
        destination_locations: JSON.stringify(formData.destination_locations.filter(d => d.trim())),
        certifications: JSON.stringify(formData.certifications.filter(c => c.trim())),
        awards: JSON.stringify(formData.awards.filter(a => a.trim()))
      };

      const response = await fetch('/api/enhanced/tour-items', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(submitData),
      });

      if (!response.ok) {
        throw new Error('Failed to create tour');
      }

      const result = await response.json();
      alert('Tour created successfully!');
      router.push(`/admin/tours/${result.id}`);
    } catch (error) {
      console.error('Error creating tour:', error);
      alert('Failed to create tour. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-lg text-gray-600">Loading...</div>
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
              href="/admin/tours"
              className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-gray-700"
            >
              <ArrowLeft className="h-4 w-4 mr-1" />
              Back to Tours
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Create New Tour</h1>
              <p className="text-sm text-gray-500">Add a new tour offering to your catalog</p>
            </div>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <div className="bg-white shadow rounded-lg">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">Basic Information</h3>
            </div>
            <div className="p-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                  Tour Name *
                </label>
                <input
                  type="text"
                  name="name"
                  id="name"
                  required
                  value={formData.name}
                  onChange={handleInputChange}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label htmlFor="slug" className="block text-sm font-medium text-gray-700">
                  URL Slug *
                </label>
                <input
                  type="text"
                  name="slug"
                  id="slug"
                  required
                  value={formData.slug}
                  onChange={handleInputChange}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label htmlFor="category_id" className="block text-sm font-medium text-gray-700">
                  Category *
                </label>
                <select
                  name="category_id"
                  id="category_id"
                  required
                  value={formData.category_id}
                  onChange={handleInputChange}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Select a category</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="title" className="block text-sm font-medium text-gray-700">
                  SEO Title
                </label>
                <input
                  type="text"
                  name="title"
                  id="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="short_description" className="block text-sm font-medium text-gray-700">
                  Short Description *
                </label>
                <textarea
                  name="short_description"
                  id="short_description"
                  rows={3}
                  required
                  value={formData.short_description}
                  onChange={handleInputChange}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Pricing & Capacity */}
          <div className="bg-white shadow rounded-lg">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">Pricing & Capacity</h3>
            </div>
            <div className="p-6 grid grid-cols-1 gap-6 sm:grid-cols-3">
              <div>
                <label htmlFor="base_price" className="block text-sm font-medium text-gray-700">
                  Base Price ($) *
                </label>
                <input
                  type="number"
                  name="base_price"
                  id="base_price"
                  min="0"
                  step="0.01"
                  required
                  value={formData.base_price}
                  onChange={handleInputChange}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label htmlFor="max_capacity" className="block text-sm font-medium text-gray-700">
                  Max Capacity *
                </label>
                <input
                  type="number"
                  name="max_capacity"
                  id="max_capacity"
                  min="1"
                  required
                  value={formData.max_capacity}
                  onChange={handleInputChange}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label htmlFor="min_capacity" className="block text-sm font-medium text-gray-700">
                  Min Capacity *
                </label>
                <input
                  type="number"
                  name="min_capacity"
                  id="min_capacity"
                  min="1"
                  required
                  value={formData.min_capacity}
                  onChange={handleInputChange}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label htmlFor="duration_minutes" className="block text-sm font-medium text-gray-700">
                  Duration (minutes) *
                </label>
                <input
                  type="number"
                  name="duration_minutes"
                  id="duration_minutes"
                  min="30"
                  required
                  value={formData.duration_minutes}
                  onChange={handleInputChange}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label htmlFor="fitness_level" className="block text-sm font-medium text-gray-700">
                  Fitness Level *
                </label>
                <select
                  name="fitness_level"
                  id="fitness_level"
                  required
                  value={formData.fitness_level}
                  onChange={handleInputChange}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="ANY">Any Level</option>
                  <option value="BASIC">Basic</option>
                  <option value="MODERATE">Moderate</option>
                  <option value="GOOD">Good</option>
                  <option value="EXCELLENT">Excellent</option>
                </select>
              </div>

              <div>
                <label htmlFor="difficulty_rating" className="block text-sm font-medium text-gray-700">
                  Difficulty Rating (1-5) *
                </label>
                <input
                  type="number"
                  name="difficulty_rating"
                  id="difficulty_rating"
                  min="1"
                  max="5"
                  required
                  value={formData.difficulty_rating}
                  onChange={handleInputChange}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Tour Highlights */}
          <div className="bg-white shadow rounded-lg">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">Tour Highlights</h3>
            </div>
            <div className="p-6">
              {formData.highlights.map((highlight, index) => (
                <div key={index} className="flex items-center space-x-3 mb-3">
                  <input
                    type="text"
                    value={highlight}
                    onChange={(e) => handleArrayChange('highlights', index, e.target.value)}
                    placeholder="Enter tour highlight"
                    className="flex-1 border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                  {formData.highlights.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeArrayItem('highlights', index)}
                      className="text-red-600 hover:text-red-900"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={() => addArrayItem('highlights')}
                className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Highlight
              </button>
            </div>
          </div>

          {/* Status & Settings */}
          <div className="bg-white shadow rounded-lg">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">Status & Settings</h3>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="flex items-center">
                  <input
                    id="is_active"
                    name="is_active"
                    type="checkbox"
                    checked={formData.is_active}
                    onChange={handleInputChange}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <label htmlFor="is_active" className="ml-2 block text-sm text-gray-900">
                    Active
                  </label>
                </div>

                <div className="flex items-center">
                  <input
                    id="is_featured"
                    name="is_featured"
                    type="checkbox"
                    checked={formData.is_featured}
                    onChange={handleInputChange}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <label htmlFor="is_featured" className="ml-2 block text-sm text-gray-900">
                    Featured
                  </label>
                </div>

                <div className="flex items-center">
                  <input
                    id="is_bestseller"
                    name="is_bestseller"
                    type="checkbox"
                    checked={formData.is_bestseller}
                    onChange={handleInputChange}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <label htmlFor="is_bestseller" className="ml-2 block text-sm text-gray-900">
                    Bestseller
                  </label>
                </div>

                <div className="flex items-center">
                  <input
                    id="instant_confirmation"
                    name="instant_confirmation"
                    type="checkbox"
                    checked={formData.instant_confirmation}
                    onChange={handleInputChange}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <label htmlFor="instant_confirmation" className="ml-2 block text-sm text-gray-900">
                    Instant Confirmation
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label htmlFor="advance_booking_required" className="block text-sm font-medium text-gray-700">
                    Advance Booking Required (hours)
                  </label>
                  <input
                    type="number"
                    name="advance_booking_required"
                    id="advance_booking_required"
                    min="0"
                    value={formData.advance_booking_required}
                    onChange={handleInputChange}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label htmlFor="sort_order" className="block text-sm font-medium text-gray-700">
                    Sort Order
                  </label>
                  <input
                    type="number"
                    name="sort_order"
                    id="sort_order"
                    min="0"
                    value={formData.sort_order}
                    onChange={handleInputChange}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex justify-end space-x-3 pb-6">
            <Link
              href="/admin/tours"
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
              {saving ? 'Creating...' : 'Create Tour'}
            </button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
}