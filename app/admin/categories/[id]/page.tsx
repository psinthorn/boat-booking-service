'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import AdminLayout from '@/components/admin/AdminLayout';
import { 
  ArrowLeft, 
  Edit, 
  Trash2, 
  Eye,
  ExternalLink,
  Tag,
  FileText,
  Image,
  Calendar,
  Users,
  TrendingUp
} from 'lucide-react';

interface Category {
  id: number;
  name: string;
  slug: string;
  title: string;
  meta_description: string;
  keywords: string;
  short_description: string;
  long_description: string;
  image_url: string;
  icon: string;
  sort_order: number;
  is_active: boolean;
  is_featured: boolean;
  tour_count: number;
  tours: any[];
  created_at: string;
  updated_at: string;
}

export default function CategoryDetailPage() {
  const params = useParams();
  const [category, setCategory] = useState<Category | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (params.id) {
      loadCategory();
    }
  }, [params.id]);

  const loadCategory = async () => {
    try {
      const response = await fetch(`/api/enhanced/categories/${params.id}`);
      if (response.ok) {
        const data = await response.json();
        setCategory(data);
      }
    } catch (error) {
      console.error('Error loading category:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-lg text-gray-600">Loading category...</div>
        </div>
      </AdminLayout>
    );
  }

  if (!category) {
    return (
      <AdminLayout>
        <div className="text-center">
          <h3 className="mt-2 text-sm font-medium text-gray-900">Category not found</h3>
          <p className="mt-1 text-sm text-gray-500">The category you're looking for doesn't exist.</p>
          <div className="mt-6">
            <Link
              href="/admin/categories"
              className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
            >
              Back to Categories
            </Link>
          </div>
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
            <div className="flex items-center">
              <Link
                href="/admin/categories"
                className="mr-4 text-gray-400 hover:text-gray-600"
              >
                <ArrowLeft className="h-6 w-6" />
              </Link>
              <div>
                <h2 className="text-2xl font-bold leading-7 text-gray-900 sm:truncate sm:text-3xl">
                  {category.name}
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Category details and associated tours
                </p>
              </div>
            </div>
          </div>
          <div className="mt-4 flex md:mt-0 md:ml-4 space-x-3">
            <a
              href={`/categories/${category.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
            >
              <ExternalLink className="h-4 w-4 mr-2" />
              View Public
            </a>
            <Link
              href={`/admin/categories/${category.id}/edit`}
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
            >
              <Edit className="h-4 w-4 mr-2" />
              Edit Category
            </Link>
          </div>
        </div>

        {/* Category Status */}
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg leading-6 font-medium text-gray-900">Status</h3>
                <div className="mt-2 flex items-center space-x-4">
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                    category.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                  }`}>
                    {category.is_active ? 'Active' : 'Inactive'}
                  </span>
                  {category.is_featured && (
                    <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800">
                      Featured
                    </span>
                  )}
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm text-gray-500">Sort Order</div>
                <div className="text-lg font-medium text-gray-900">{category.sort_order}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Users className="h-6 w-6 text-gray-400" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Tours</dt>
                    <dd className="text-lg font-medium text-gray-900">{category.tour_count}</dd>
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
                    <dt className="text-sm font-medium text-gray-500 truncate">Created</dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {new Date(category.created_at).toLocaleDateString()}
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
                  <TrendingUp className="h-6 w-6 text-gray-400" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Updated</dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {new Date(category.updated_at).toLocaleDateString()}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Category Information */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Basic Info */}
          <div className="bg-white shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                Basic Information
              </h3>
              
              <dl className="space-y-4">
                <div>
                  <dt className="text-sm font-medium text-gray-500">Name</dt>
                  <dd className="mt-1 text-sm text-gray-900">{category.name}</dd>
                </div>
                
                <div>
                  <dt className="text-sm font-medium text-gray-500">Slug</dt>
                  <dd className="mt-1 text-sm text-gray-900 font-mono bg-gray-100 px-2 py-1 rounded">
                    /{category.slug}
                  </dd>
                </div>
                
                {category.icon && (
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Icon</dt>
                    <dd className="mt-1 text-sm text-gray-900">{category.icon}</dd>
                  </div>
                )}
                
                {category.short_description && (
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Short Description</dt>
                    <dd className="mt-1 text-sm text-gray-900">{category.short_description}</dd>
                  </div>
                )}
              </dl>
            </div>
          </div>

          {/* SEO Information */}
          <div className="bg-white shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                SEO Information
              </h3>
              
              <dl className="space-y-4">
                {category.title && (
                  <div>
                    <dt className="text-sm font-medium text-gray-500">SEO Title</dt>
                    <dd className="mt-1 text-sm text-gray-900">{category.title}</dd>
                  </div>
                )}
                
                {category.meta_description && (
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Meta Description</dt>
                    <dd className="mt-1 text-sm text-gray-900">{category.meta_description}</dd>
                  </div>
                )}
                
                {category.keywords && (
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Keywords</dt>
                    <dd className="mt-1">
                      <div className="flex flex-wrap gap-1">
                        {category.keywords.split(',').map((keyword, index) => (
                          <span
                            key={index}
                            className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-blue-100 text-blue-800"
                          >
                            {keyword.trim()}
                          </span>
                        ))}
                      </div>
                    </dd>
                  </div>
                )}
              </dl>
            </div>
          </div>
        </div>

        {/* Long Description */}
        {category.long_description && (
          <div className="bg-white shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                Description
              </h3>
              <div className="prose max-w-none">
                <p className="text-sm text-gray-900 whitespace-pre-wrap">
                  {category.long_description}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Associated Tours */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg leading-6 font-medium text-gray-900">
                Associated Tours ({category.tour_count})
              </h3>
              <Link
                href={`/admin/tours/new?category=${category.id}`}
                className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-blue-700 bg-blue-100 hover:bg-blue-200"
              >
                Add Tour
              </Link>
            </div>
            
            {category.tours && category.tours.length > 0 ? (
              <div className="space-y-3">
                {category.tours.map((tour) => (
                  <div key={tour.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                    <div>
                      <h4 className="text-sm font-medium text-gray-900">{tour.title}</h4>
                      <p className="text-sm text-gray-500">{tour.short_description}</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Link
                        href={`/admin/tours/${tour.slug}`}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        <Eye className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6">
                <FileText className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No tours yet</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Get started by adding tours to this category.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}