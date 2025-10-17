'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import AdminLayout from '@/components/admin/AdminLayout';
import { 
  Plus, 
  Search, 
  Filter, 
  Eye, 
  Edit, 
  Trash2, 
  Download,
  Star,
  MessageSquare,
  User,
  Calendar,
  CheckCircle,
  XCircle,
  AlertTriangle,
  ThumbsUp,
  ThumbsDown
} from 'lucide-react';

interface Review {
  id: number;
  customer_name: string;
  customer_email: string;
  tour_name: string;
  rating: number;
  title: string;
  comment: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  created_at: string;
  booking_id: number;
  is_featured: boolean;
  admin_response?: string;
}

export default function ReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [ratingFilter, setRatingFilter] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState<{ show: boolean; reviewId: number | null }>({
    show: false,
    reviewId: null
  });

  useEffect(() => {
    loadReviews();
  }, []);

  const loadReviews = async () => {
    try {
      // Simulate API call - replace with actual reviews API
      const mockReviews: Review[] = [
        {
          id: 1,
          customer_name: 'John Smith',
          customer_email: 'john@example.com',
          tour_name: 'Sunset Island Cruise',
          rating: 5,
          title: 'Amazing sunset tour!',
          comment: 'Had an incredible time on the sunset cruise. The crew was professional and the views were breathtaking. Highly recommend!',
          status: 'APPROVED',
          created_at: '2024-01-15T14:30:00Z',
          booking_id: 123,
          is_featured: true
        },
        {
          id: 2,
          customer_name: 'Sarah Johnson',
          customer_email: 'sarah@example.com',
          tour_name: 'Fishing Adventure',
          rating: 4,
          title: 'Great fishing experience',
          comment: 'Caught several fish and had a great time. The equipment was in good condition.',
          status: 'APPROVED',
          created_at: '2024-01-14T10:15:00Z',
          booking_id: 124,
          is_featured: false
        },
        {
          id: 3,
          customer_name: 'Mike Wilson',
          customer_email: 'mike@example.com',
          tour_name: 'Snorkeling Paradise',
          rating: 3,
          title: 'Average experience',
          comment: 'The snorkeling was okay but the water was a bit murky. Could have been better.',
          status: 'PENDING',
          created_at: '2024-01-13T16:45:00Z',
          booking_id: 125,
          is_featured: false
        },
        {
          id: 4,
          customer_name: 'Emma Davis',
          customer_email: 'emma@example.com',
          tour_name: 'Private Yacht Charter',
          rating: 5,
          title: 'Luxury at its finest',
          comment: 'Absolutely fantastic yacht charter. The crew was amazing and the yacht was pristine.',
          status: 'APPROVED',
          created_at: '2024-01-12T11:20:00Z',
          booking_id: 126,
          is_featured: true,
          admin_response: 'Thank you for your wonderful feedback! We\'re thrilled you enjoyed the experience.'
        },
        {
          id: 5,
          customer_name: 'David Brown',
          customer_email: 'david@example.com',
          tour_name: 'Island Hopping Tour',
          rating: 2,
          title: 'Disappointing trip',
          comment: 'The tour was rushed and we didn\'t spend enough time at each location. Not worth the money.',
          status: 'REJECTED',
          created_at: '2024-01-11T09:30:00Z',
          booking_id: 127,
          is_featured: false
        }
      ];

      await new Promise(resolve => setTimeout(resolve, 500));
      setReviews(mockReviews);
    } catch (error) {
      console.error('Error loading reviews:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (reviewId: number, newStatus: 'APPROVED' | 'REJECTED') => {
    try {
      setReviews(prev => prev.map(review => 
        review.id === reviewId ? { ...review, status: newStatus } : review
      ));
      // TODO: Make actual API call
      alert(`Review ${newStatus.toLowerCase()} successfully!`);
    } catch (error) {
      console.error('Error updating review status:', error);
      alert('Failed to update review status');
    }
  };

  const handleFeatureToggle = async (reviewId: number) => {
    try {
      setReviews(prev => prev.map(review => 
        review.id === reviewId ? { ...review, is_featured: !review.is_featured } : review
      ));
      // TODO: Make actual API call
      alert('Review feature status updated!');
    } catch (error) {
      console.error('Error updating featured status:', error);
      alert('Failed to update featured status');
    }
  };

  const handleDelete = async (reviewId: number) => {
    try {
      setReviews(prev => prev.filter(review => review.id !== reviewId));
      setDeleteConfirm({ show: false, reviewId: null });
      alert('Review deleted successfully!');
    } catch (error) {
      console.error('Error deleting review:', error);
      alert('Failed to delete review');
    }
  };

  const filteredReviews = reviews.filter(review => {
    const matchesSearch = !searchTerm || 
      review.customer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      review.tour_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      review.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      review.comment.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = !statusFilter || review.status === statusFilter;
    const matchesRating = !ratingFilter || review.rating.toString() === ratingFilter;
    
    return matchesSearch && matchesStatus && matchesRating;
  });

  const getStatusBadge = (status: string) => {
    const statusStyles = {
      APPROVED: 'bg-green-100 text-green-800',
      PENDING: 'bg-yellow-100 text-yellow-800',
      REJECTED: 'bg-red-100 text-red-800'
    };

    const StatusIcon = status === 'APPROVED' ? CheckCircle : 
                     status === 'PENDING' ? AlertTriangle : XCircle;

    return (
      <span className={`inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full ${
        statusStyles[status as keyof typeof statusStyles] || 'bg-gray-100 text-gray-800'
      }`}>
        <StatusIcon className="h-3 w-3 mr-1" />
        {status}
      </span>
    );
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-4 w-4 ${
              star <= rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
            }`}
          />
        ))}
      </div>
    );
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-lg text-gray-600">Loading reviews...</div>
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
              Are you sure you want to delete this review? This action cannot be undone.
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setDeleteConfirm({ show: false, reviewId: null })}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={() => deleteConfirm.reviewId && handleDelete(deleteConfirm.reviewId)}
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
              Reviews Management
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Manage customer reviews and feedback
            </p>
          </div>
          <div className="mt-4 flex md:mt-0 md:ml-4 space-x-3">
            <button className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
              <Download className="h-4 w-4 mr-2" />
              Export
            </button>
          </div>
        </div>

        {/* Stats cards */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <MessageSquare className="h-6 w-6 text-gray-400" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Total Reviews</dt>
                    <dd className="text-lg font-medium text-gray-900">{filteredReviews.length}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <CheckCircle className="h-6 w-6 text-gray-400" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Approved</dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {filteredReviews.filter(r => r.status === 'APPROVED').length}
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
                  <AlertTriangle className="h-6 w-6 text-gray-400" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Pending</dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {filteredReviews.filter(r => r.status === 'PENDING').length}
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
                  <Star className="h-6 w-6 text-gray-400" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Avg Rating</dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {(filteredReviews.reduce((sum, r) => sum + r.rating, 0) / filteredReviews.length || 0).toFixed(1)}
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
                    placeholder="Search reviews by customer, tour, or content..."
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
                  <option value="APPROVED">Approved</option>
                  <option value="PENDING">Pending</option>
                  <option value="REJECTED">Rejected</option>
                </select>
                <select 
                  value={ratingFilter}
                  onChange={(e) => setRatingFilter(e.target.value)}
                  className="block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
                >
                  <option value="">All Ratings</option>
                  <option value="5">5 Stars</option>
                  <option value="4">4 Stars</option>
                  <option value="3">3 Stars</option>
                  <option value="2">2 Stars</option>
                  <option value="1">1 Star</option>
                </select>
                <button 
                  onClick={() => {
                    setSearchTerm('');
                    setStatusFilter('');
                    setRatingFilter('');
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

        {/* Reviews list */}
        <div className="bg-white shadow rounded-lg overflow-hidden">
          <div className="divide-y divide-gray-200">
            {filteredReviews.map((review) => (
              <div key={review.id} className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <div className="flex items-center space-x-2">
                        <User className="h-4 w-4 text-gray-400" />
                        <span className="text-sm font-medium text-gray-900">{review.customer_name}</span>
                      </div>
                      {renderStars(review.rating)}
                      {review.is_featured && (
                        <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-purple-100 text-purple-800">
                          Featured
                        </span>
                      )}
                      {getStatusBadge(review.status)}
                    </div>
                    
                    <h4 className="text-lg font-medium text-gray-900 mb-1">{review.title}</h4>
                    <p className="text-sm text-gray-600 mb-2">Tour: {review.tour_name}</p>
                    <p className="text-gray-700 mb-3">{review.comment}</p>
                    
                    {review.admin_response && (
                      <div className="bg-blue-50 border-l-4 border-blue-400 p-3 mb-3">
                        <div className="flex">
                          <div className="ml-3">
                            <p className="text-sm text-blue-700">
                              <strong>Admin Response:</strong> {review.admin_response}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                    
                    <div className="flex items-center text-sm text-gray-500">
                      <Calendar className="h-4 w-4 mr-1" />
                      {new Date(review.created_at).toLocaleDateString()}
                    </div>
                  </div>
                  
                  <div className="flex flex-col space-y-2 ml-4">
                    {review.status === 'PENDING' && (
                      <>
                        <button
                          onClick={() => handleStatusUpdate(review.id, 'APPROVED')}
                          className="inline-flex items-center px-3 py-1 text-xs font-medium rounded-md text-green-700 bg-green-100 hover:bg-green-200"
                        >
                          <ThumbsUp className="h-3 w-3 mr-1" />
                          Approve
                        </button>
                        <button
                          onClick={() => handleStatusUpdate(review.id, 'REJECTED')}
                          className="inline-flex items-center px-3 py-1 text-xs font-medium rounded-md text-red-700 bg-red-100 hover:bg-red-200"
                        >
                          <ThumbsDown className="h-3 w-3 mr-1" />
                          Reject
                        </button>
                      </>
                    )}
                    
                    <button
                      onClick={() => handleFeatureToggle(review.id)}
                      className={`inline-flex items-center px-3 py-1 text-xs font-medium rounded-md ${
                        review.is_featured 
                          ? 'text-purple-700 bg-purple-100 hover:bg-purple-200'
                          : 'text-gray-700 bg-gray-100 hover:bg-gray-200'
                      }`}
                    >
                      <Star className="h-3 w-3 mr-1" />
                      {review.is_featured ? 'Unfeature' : 'Feature'}
                    </button>
                    
                    <Link
                      href={`/admin/reviews/${review.id}`}
                      className="inline-flex items-center px-3 py-1 text-xs font-medium rounded-md text-blue-700 bg-blue-100 hover:bg-blue-200"
                    >
                      <Eye className="h-3 w-3 mr-1" />
                      View
                    </Link>
                    
                    <button
                      onClick={() => setDeleteConfirm({ show: true, reviewId: review.id })}
                      className="inline-flex items-center px-3 py-1 text-xs font-medium rounded-md text-red-700 bg-red-100 hover:bg-red-200"
                    >
                      <Trash2 className="h-3 w-3 mr-1" />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredReviews.length === 0 && (
            <div className="text-center py-12">
              <MessageSquare className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No reviews found</h3>
              <p className="mt-1 text-sm text-gray-500">
                {searchTerm || statusFilter || ratingFilter ? 'Try adjusting your search criteria.' : 'No customer reviews available yet.'}
              </p>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}