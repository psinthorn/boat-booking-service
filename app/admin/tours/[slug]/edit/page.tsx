'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import AdminLayout from '@/components/admin/AdminLayout';
import { 
  Save, 
  ArrowLeft, 
  Plus, 
  X, 
  Upload,
  Eye,
  MapPin,
  Clock,
  Users,
  Star,
  DollarSign
} from 'lucide-react';

interface TourCategory {
  id: number;
  name: string;
  slug: string;
}

interface TourFormData {
  title: string;
  slug: string;
  category_id: number;
  short_description: string;
  long_description: string;
  highlights: string[];
  included_items: string[];
  excluded_items: string[];
  duration_hours: number;
  min_participants: number;
  max_participants: number;
  base_price: number;
  child_price: number;
  infant_price: number;
  difficulty_level: string;
  age_restriction: string;
  pickup_locations: string[];
  dropoff_locations: string[];
  departure_times: string[];
  meeting_point: string;
  meeting_instructions: string;
  what_to_bring: string[];
  physical_requirements: string;
  cancellation_policy: string;
  weather_policy: string;
  group_discount_threshold: number;
  group_discount_percentage: number;
  early_bird_discount_days: number;
  early_bird_discount_percentage: number;
  seasonal_pricing_active: boolean;
  requires_booking_approval: boolean;
  booking_advance_days: number;
  booking_deadline_hours: number;
  status: string;
  featured: boolean;
  seo_title: string;
  seo_description: string;
  seo_keywords: string;
  language_availability: string[];
  accessibility_features: string[];
  safety_equipment: string[];
  certifications_required: string[];
  insurance_included: boolean;
  equipment_provided: string[];
  dietary_accommodations: string[];
  special_requirements: string;
  tags: string[];
  images: string[];
}

export default function EditTourPage() {
  const router = useRouter();
  const params = useParams();
  const slug = params.slug as string;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState<TourCategory[]>([]);
  const [formData, setFormData] = useState<TourFormData>({
    title: '',
    slug: '',
    category_id: 0,
    short_description: '',
    long_description: '',
    highlights: [],
    included_items: [],
    excluded_items: [],
    duration_hours: 1,
    min_participants: 1,
    max_participants: 10,
    base_price: 0,
    child_price: 0,
    infant_price: 0,
    difficulty_level: 'easy',
    age_restriction: '',
    pickup_locations: [],
    dropoff_locations: [],
    departure_times: [],
    meeting_point: '',
    meeting_instructions: '',
    what_to_bring: [],
    physical_requirements: '',
    cancellation_policy: '',
    weather_policy: '',
    group_discount_threshold: 0,
    group_discount_percentage: 0,
    early_bird_discount_days: 0,
    early_bird_discount_percentage: 0,
    seasonal_pricing_active: false,
    requires_booking_approval: false,
    booking_advance_days: 1,
    booking_deadline_hours: 24,
    status: 'active',
    featured: false,
    seo_title: '',
    seo_description: '',
    seo_keywords: '',
    language_availability: ['english'],
    accessibility_features: [],
    safety_equipment: [],
    certifications_required: [],
    insurance_included: true,
    equipment_provided: [],
    dietary_accommodations: [],
    special_requirements: '',
    tags: [],
    images: []
  });

  useEffect(() => {
    loadTourData();
    loadCategories();
  }, [slug]);

  const loadTourData = async () => {
    try {
      const response = await fetch(`/api/enhanced/tour-items/${slug}`);
      if (!response.ok) throw new Error('Failed to load tour');
      
      const tour = await response.json();
      
      // Convert database fields to form fields
      setFormData({
        title: tour.title || '',
        slug: tour.slug || '',
        category_id: tour.category_id || 0,
        short_description: tour.short_description || '',
        long_description: tour.long_description || '',
        highlights: tour.highlights ? tour.highlights.split(',') : [],
        included_items: tour.included_items ? tour.included_items.split(',') : [],
        excluded_items: tour.excluded_items ? tour.excluded_items.split(',') : [],
        duration_hours: tour.duration_hours || 1,
        min_participants: tour.min_participants || 1,
        max_participants: tour.max_participants || 10,
        base_price: tour.base_price || 0,
        child_price: tour.child_price || 0,
        infant_price: tour.infant_price || 0,
        difficulty_level: tour.difficulty_level || 'easy',
        age_restriction: tour.age_restriction || '',
        pickup_locations: tour.pickup_locations ? tour.pickup_locations.split(',') : [],
        dropoff_locations: tour.dropoff_locations ? tour.dropoff_locations.split(',') : [],
        departure_times: tour.departure_times ? tour.departure_times.split(',') : [],
        meeting_point: tour.meeting_point || '',
        meeting_instructions: tour.meeting_instructions || '',
        what_to_bring: tour.what_to_bring ? tour.what_to_bring.split(',') : [],
        physical_requirements: tour.physical_requirements || '',
        cancellation_policy: tour.cancellation_policy || '',
        weather_policy: tour.weather_policy || '',
        group_discount_threshold: tour.group_discount_threshold || 0,
        group_discount_percentage: tour.group_discount_percentage || 0,
        early_bird_discount_days: tour.early_bird_discount_days || 0,
        early_bird_discount_percentage: tour.early_bird_discount_percentage || 0,
        seasonal_pricing_active: tour.seasonal_pricing_active || false,
        requires_booking_approval: tour.requires_booking_approval || false,
        booking_advance_days: tour.booking_advance_days || 1,
        booking_deadline_hours: tour.booking_deadline_hours || 24,
        status: tour.status || 'active',
        featured: tour.featured || false,
        seo_title: tour.seo_title || '',
        seo_description: tour.seo_description || '',
        seo_keywords: tour.seo_keywords || '',
        language_availability: tour.language_availability ? tour.language_availability.split(',') : ['english'],
        accessibility_features: tour.accessibility_features ? tour.accessibility_features.split(',') : [],
        safety_equipment: tour.safety_equipment ? tour.safety_equipment.split(',') : [],
        certifications_required: tour.certifications_required ? tour.certifications_required.split(',') : [],
        insurance_included: tour.insurance_included || true,
        equipment_provided: tour.equipment_provided ? tour.equipment_provided.split(',') : [],
        dietary_accommodations: tour.dietary_accommodations ? tour.dietary_accommodations.split(',') : [],
        special_requirements: tour.special_requirements || '',
        tags: tour.tags ? tour.tags.split(',') : [],
        images: tour.images ? tour.images.split(',') : []
      });
    } catch (error) {
      console.error('Error loading tour:', error);
      alert('Failed to load tour data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const loadCategories = async () => {
    try {
      const response = await fetch('/api/enhanced/tour-categories');
      if (response.ok) {
        const data = await response.json();
        setCategories(data);
      }
    } catch (error) {
      console.error('Error loading categories:', error);
    }
  };

  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9 -]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();
  };

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const title = e.target.value;
    setFormData(prev => ({
      ...prev,
      title,
      slug: generateSlug(title),
      seo_title: title
    }));
  };

  const addArrayItem = (field: keyof TourFormData, value: string) => {
    if (value.trim()) {
      setFormData(prev => ({
        ...prev,
        [field]: [...(prev[field] as string[]), value.trim()]
      }));
    }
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
      const response = await fetch(`/api/enhanced/tour-items/${slug}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          highlights: formData.highlights.join(','),
          included_items: formData.included_items.join(','),
          excluded_items: formData.excluded_items.join(','),
          pickup_locations: formData.pickup_locations.join(','),
          dropoff_locations: formData.dropoff_locations.join(','),
          departure_times: formData.departure_times.join(','),
          what_to_bring: formData.what_to_bring.join(','),
          language_availability: formData.language_availability.join(','),
          accessibility_features: formData.accessibility_features.join(','),
          safety_equipment: formData.safety_equipment.join(','),
          certifications_required: formData.certifications_required.join(','),
          equipment_provided: formData.equipment_provided.join(','),
          dietary_accommodations: formData.dietary_accommodations.join(','),
          tags: formData.tags.join(','),
          images: formData.images.join(',')
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to update tour');
      }

      alert('Tour updated successfully!');
      router.push('/admin/tours');
    } catch (error) {
      console.error('Error updating tour:', error);
      alert('Failed to update tour. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-lg text-gray-600">Loading tour...</div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Page header */}
        <div className="md:flex md:items-center md:justify-between">
          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-3">
              <button
                onClick={() => router.back()}
                className="p-2 rounded-md border border-gray-300 bg-white hover:bg-gray-50"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <div>
                <h2 className="text-2xl font-bold leading-7 text-gray-900 sm:truncate sm:text-3xl">
                  Edit Tour: {formData.title}
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Update tour information and settings
                </p>
              </div>
            </div>
          </div>
          <div className="mt-4 flex md:mt-0 md:ml-4 space-x-3">
            <button
              type="button"
              onClick={() => router.push(`/admin/tours/${slug}`)}
              className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
            >
              <Eye className="h-4 w-4 mr-2" />
              Preview
            </button>
            <button
              onClick={handleSubmit}
              disabled={saving}
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
            >
              <Save className="h-4 w-4 mr-2" />
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Basic Information */}
          <div className="bg-white shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">Basic Information</h3>
              
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Tour Title *
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={handleTitleChange}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    URL Slug
                  </label>
                  <input
                    type="text"
                    value={formData.slug}
                    onChange={(e) => setFormData(prev => ({ ...prev, slug: e.target.value }))}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Category *
                  </label>
                  <select
                    value={formData.category_id}
                    onChange={(e) => setFormData(prev => ({ ...prev, category_id: parseInt(e.target.value) }))}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    required
                  >
                    <option value={0}>Select Category</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Short Description *
                  </label>
                  <textarea
                    value={formData.short_description}
                    onChange={(e) => setFormData(prev => ({ ...prev, short_description: e.target.value }))}
                    rows={3}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Long Description
                  </label>
                  <textarea
                    value={formData.long_description}
                    onChange={(e) => setFormData(prev => ({ ...prev, long_description: e.target.value }))}
                    rows={6}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Tour Details */}
          <div className="bg-white shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">Tour Details</h3>
              
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    <Clock className="inline h-4 w-4 mr-1" />
                    Duration (hours) *
                  </label>
                  <input
                    type="number"
                    min="0.5"
                    step="0.5"
                    value={formData.duration_hours}
                    onChange={(e) => setFormData(prev => ({ ...prev, duration_hours: parseFloat(e.target.value) }))}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    <Users className="inline h-4 w-4 mr-1" />
                    Min Participants *
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={formData.min_participants}
                    onChange={(e) => setFormData(prev => ({ ...prev, min_participants: parseInt(e.target.value) }))}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    <Users className="inline h-4 w-4 mr-1" />
                    Max Participants *
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={formData.max_participants}
                    onChange={(e) => setFormData(prev => ({ ...prev, max_participants: parseInt(e.target.value) }))}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    <Star className="inline h-4 w-4 mr-1" />
                    Difficulty Level *
                  </label>
                  <select
                    value={formData.difficulty_level}
                    onChange={(e) => setFormData(prev => ({ ...prev, difficulty_level: e.target.value }))}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    required
                  >
                    <option value="easy">Easy</option>
                    <option value="moderate">Moderate</option>
                    <option value="challenging">Challenging</option>
                    <option value="extreme">Extreme</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Age Restriction
                  </label>
                  <input
                    type="text"
                    value={formData.age_restriction}
                    onChange={(e) => setFormData(prev => ({ ...prev, age_restriction: e.target.value }))}
                    placeholder="e.g., 12+ years"
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Status *
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value }))}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    required
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="draft">Draft</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
              </div>

              <div className="mt-6 flex items-center space-x-6">
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    checked={formData.featured}
                    onChange={(e) => setFormData(prev => ({ ...prev, featured: e.target.checked }))}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <label className="ml-2 block text-sm text-gray-900">
                    Featured Tour
                  </label>
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    checked={formData.requires_booking_approval}
                    onChange={(e) => setFormData(prev => ({ ...prev, requires_booking_approval: e.target.checked }))}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <label className="ml-2 block text-sm text-gray-900">
                    Requires Booking Approval
                  </label>
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    checked={formData.insurance_included}
                    onChange={(e) => setFormData(prev => ({ ...prev, insurance_included: e.target.checked }))}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <label className="ml-2 block text-sm text-gray-900">
                    Insurance Included
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Pricing */}
          <div className="bg-white shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                <DollarSign className="inline h-5 w-5 mr-2" />
                Pricing
              </h3>
              
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Base Price (Adult) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.base_price}
                    onChange={(e) => setFormData(prev => ({ ...prev, base_price: parseFloat(e.target.value) }))}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Child Price
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.child_price}
                    onChange={(e) => setFormData(prev => ({ ...prev, child_price: parseFloat(e.target.value) }))}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Infant Price
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.infant_price}
                    onChange={(e) => setFormData(prev => ({ ...prev, infant_price: parseFloat(e.target.value) }))}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* SEO Settings */}
          <div className="bg-white shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">SEO Settings</h3>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    SEO Title
                  </label>
                  <input
                    type="text"
                    value={formData.seo_title}
                    onChange={(e) => setFormData(prev => ({ ...prev, seo_title: e.target.value }))}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    SEO Description
                  </label>
                  <textarea
                    value={formData.seo_description}
                    onChange={(e) => setFormData(prev => ({ ...prev, seo_description: e.target.value }))}
                    rows={3}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    SEO Keywords
                  </label>
                  <input
                    type="text"
                    value={formData.seo_keywords}
                    onChange={(e) => setFormData(prev => ({ ...prev, seo_keywords: e.target.value }))}
                    placeholder="Comma-separated keywords"
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
}