'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import AdminLayout from '@/components/admin/AdminLayout';
import { 
  Plus, 
  Search, 
  Filter, 
  Eye, 
  Download,
  DollarSign,
  CreditCard,
  RefreshCw,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  TrendingUp,
  Calendar,
  Users,
  Receipt
} from 'lucide-react';

interface Payment {
  id: number;
  booking_id: number;
  customer_name: string;
  customer_email: string;
  tour_name: string;
  amount: number;
  currency: string;
  payment_method: 'PAYPAL' | 'STRIPE' | 'BANK_TRANSFER';
  status: 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED' | 'CANCELLED';
  transaction_id: string;
  paypal_order_id?: string;
  created_at: string;
  updated_at: string;
  refund_amount?: number;
  refund_reason?: string;
  fees: number;
  net_amount: number;
}

export default function PaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [methodFilter, setMethodFilter] = useState('');
  const [dateRange, setDateRange] = useState('30d');
  const [refundModal, setRefundModal] = useState<{ show: boolean; paymentId: number | null }>({
    show: false,
    paymentId: null
  });
  const [refundData, setRefundData] = useState({
    amount: '',
    reason: '',
    notes: ''
  });

  useEffect(() => {
    loadPayments();
  }, [dateRange]);

  const loadPayments = async () => {
    setLoading(true);
    try {
      // Simulate API call - replace with actual payments API
      const mockPayments: Payment[] = [
        {
          id: 1,
          booking_id: 123,
          customer_name: 'John Smith',
          customer_email: 'john@example.com',
          tour_name: 'Sunset Island Cruise',
          amount: 250.00,
          currency: 'USD',
          payment_method: 'PAYPAL',
          status: 'COMPLETED',
          transaction_id: 'TXN_20240115_001',
          paypal_order_id: 'PAYPAL_ORDER_123',
          created_at: '2024-01-15T14:30:00Z',
          updated_at: '2024-01-15T14:35:00Z',
          fees: 7.50,
          net_amount: 242.50
        },
        {
          id: 2,
          booking_id: 124,
          customer_name: 'Sarah Johnson',
          customer_email: 'sarah@example.com',
          tour_name: 'Fishing Adventure',
          amount: 180.00,
          currency: 'USD',
          payment_method: 'STRIPE',
          status: 'COMPLETED',
          transaction_id: 'TXN_20240114_002',
          created_at: '2024-01-14T10:15:00Z',
          updated_at: '2024-01-14T10:18:00Z',
          fees: 5.40,
          net_amount: 174.60
        },
        {
          id: 3,
          booking_id: 125,
          customer_name: 'Mike Wilson',
          customer_email: 'mike@example.com',
          tour_name: 'Snorkeling Paradise',
          amount: 320.00,
          currency: 'USD',
          payment_method: 'PAYPAL',
          status: 'PENDING',
          transaction_id: 'TXN_20240113_003',
          created_at: '2024-01-13T16:45:00Z',
          updated_at: '2024-01-13T16:45:00Z',
          fees: 9.60,
          net_amount: 310.40
        },
        {
          id: 4,
          booking_id: 126,
          customer_name: 'Emma Davis',
          customer_email: 'emma@example.com',
          tour_name: 'Private Yacht Charter',
          amount: 500.00,
          currency: 'USD',
          payment_method: 'BANK_TRANSFER',
          status: 'COMPLETED',
          transaction_id: 'TXN_20240112_004',
          created_at: '2024-01-12T11:20:00Z',
          updated_at: '2024-01-12T14:30:00Z',
          fees: 0.00,
          net_amount: 500.00
        },
        {
          id: 5,
          booking_id: 127,
          customer_name: 'David Brown',
          customer_email: 'david@example.com',
          tour_name: 'Island Hopping Tour',
          amount: 150.00,
          currency: 'USD',
          payment_method: 'PAYPAL',
          status: 'REFUNDED',
          transaction_id: 'TXN_20240111_005',
          created_at: '2024-01-11T09:30:00Z',
          updated_at: '2024-01-12T15:20:00Z',
          refund_amount: 150.00,
          refund_reason: 'Customer cancellation',
          fees: 4.50,
          net_amount: -4.50
        }
      ];

      await new Promise(resolve => setTimeout(resolve, 500));
      setPayments(mockPayments);
    } catch (error) {
      console.error('Error loading payments:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefund = async () => {
    try {
      if (!refundModal.paymentId) return;
      
      const amount = parseFloat(refundData.amount);
      if (isNaN(amount) || amount <= 0) {
        alert('Please enter a valid refund amount');
        return;
      }

      // Update payment status
      setPayments(prev => prev.map(payment => 
        payment.id === refundModal.paymentId 
          ? { 
              ...payment, 
              status: 'REFUNDED', 
              refund_amount: amount,
              refund_reason: refundData.reason,
              net_amount: payment.amount - amount - payment.fees
            }
          : payment
      ));

      setRefundModal({ show: false, paymentId: null });
      setRefundData({ amount: '', reason: '', notes: '' });
      alert('Refund processed successfully!');
    } catch (error) {
      console.error('Error processing refund:', error);
      alert('Failed to process refund');
    }
  };

  const filteredPayments = payments.filter(payment => {
    const matchesSearch = !searchTerm || 
      payment.customer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payment.customer_email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payment.tour_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payment.transaction_id.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = !statusFilter || payment.status === statusFilter;
    const matchesMethod = !methodFilter || payment.payment_method === methodFilter;
    
    return matchesSearch && matchesStatus && matchesMethod;
  });

  const getStatusBadge = (status: string) => {
    const statusStyles = {
      COMPLETED: 'bg-green-100 text-green-800',
      PENDING: 'bg-yellow-100 text-yellow-800',
      FAILED: 'bg-red-100 text-red-800',
      REFUNDED: 'bg-blue-100 text-blue-800',
      CANCELLED: 'bg-gray-100 text-gray-800'
    };

    const StatusIcon = status === 'COMPLETED' ? CheckCircle : 
                     status === 'PENDING' ? Clock : 
                     status === 'FAILED' ? XCircle :
                     status === 'REFUNDED' ? RefreshCw : AlertTriangle;

    return (
      <span className={`inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full ${
        statusStyles[status as keyof typeof statusStyles] || 'bg-gray-100 text-gray-800'
      }`}>
        <StatusIcon className="h-3 w-3 mr-1" />
        {status}
      </span>
    );
  };

  const getMethodBadge = (method: string) => {
    const methodStyles = {
      PAYPAL: 'bg-blue-100 text-blue-800',
      STRIPE: 'bg-purple-100 text-purple-800',
      BANK_TRANSFER: 'bg-gray-100 text-gray-800'
    };

    return (
      <span className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded-full ${
        methodStyles[method as keyof typeof methodStyles] || 'bg-gray-100 text-gray-800'
      }`}>
        <CreditCard className="h-3 w-3 mr-1" />
        {method.replace('_', ' ')}
      </span>
    );
  };

  const totalRevenue = filteredPayments
    .filter(p => p.status === 'COMPLETED')
    .reduce((sum, p) => sum + p.net_amount, 0);

  const totalRefunds = filteredPayments
    .filter(p => p.status === 'REFUNDED')
    .reduce((sum, p) => sum + (p.refund_amount || 0), 0);

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-lg text-gray-600">Loading payments...</div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      {/* Refund Modal */}
      {refundModal.show && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Process Refund</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Refund Amount ($)</label>
                <input
                  type="number"
                  step="0.01"
                  value={refundData.amount}
                  onChange={(e) => setRefundData({...refundData, amount: e.target.value})}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  placeholder="0.00"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Reason</label>
                <select
                  value={refundData.reason}
                  onChange={(e) => setRefundData({...refundData, reason: e.target.value})}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                >
                  <option value="">Select reason</option>
                  <option value="Customer cancellation">Customer cancellation</option>
                  <option value="Weather cancellation">Weather cancellation</option>
                  <option value="Equipment malfunction">Equipment malfunction</option>
                  <option value="Duplicate payment">Duplicate payment</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Notes (Optional)</label>
                <textarea
                  value={refundData.notes}
                  onChange={(e) => setRefundData({...refundData, notes: e.target.value})}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  rows={3}
                  placeholder="Additional notes..."
                />
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setRefundModal({ show: false, paymentId: null })}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleRefund}
                className="px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-red-600 hover:bg-red-700"
              >
                Process Refund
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
              Payment Management
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Manage transactions, refunds, and financial reporting
            </p>
          </div>
          <div className="mt-4 flex md:mt-0 md:ml-4 space-x-3">
            <select 
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
            >
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
              <option value="1y">Last year</option>
            </select>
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
                  <DollarSign className="h-6 w-6 text-green-400" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Total Revenue</dt>
                    <dd className="flex items-baseline">
                      <div className="text-2xl font-semibold text-gray-900">
                        ${totalRevenue.toLocaleString()}
                      </div>
                      <div className="ml-2 flex items-baseline text-sm font-semibold text-green-600">
                        <TrendingUp className="h-4 w-4 mr-1" />
                        +12%
                      </div>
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
                  <Receipt className="h-6 w-6 text-blue-400" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Total Transactions</dt>
                    <dd className="text-lg font-medium text-gray-900">{filteredPayments.length}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <RefreshCw className="h-6 w-6 text-orange-400" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Total Refunds</dt>
                    <dd className="text-lg font-medium text-gray-900">${totalRefunds.toLocaleString()}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Clock className="h-6 w-6 text-yellow-400" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Pending</dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {filteredPayments.filter(p => p.status === 'PENDING').length}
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
                    placeholder="Search by customer, tour, or transaction ID..."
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
                  <option value="COMPLETED">Completed</option>
                  <option value="PENDING">Pending</option>
                  <option value="FAILED">Failed</option>
                  <option value="REFUNDED">Refunded</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
                <select 
                  value={methodFilter}
                  onChange={(e) => setMethodFilter(e.target.value)}
                  className="block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
                >
                  <option value="">All Methods</option>
                  <option value="PAYPAL">PayPal</option>
                  <option value="STRIPE">Stripe</option>
                  <option value="BANK_TRANSFER">Bank Transfer</option>
                </select>
                <button 
                  onClick={() => {
                    setSearchTerm('');
                    setStatusFilter('');
                    setMethodFilter('');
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

        {/* Payments table */}
        <div className="bg-white shadow rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Transaction
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Customer & Tour
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Amount
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Method
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredPayments.map((payment) => (
                  <tr key={payment.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">#{payment.id}</div>
                        <div className="text-sm text-gray-500">{payment.transaction_id}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{payment.customer_name}</div>
                        <div className="text-sm text-gray-500">{payment.tour_name}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          ${payment.amount.toFixed(2)}
                        </div>
                        <div className="text-sm text-gray-500">
                          Net: ${payment.net_amount.toFixed(2)}
                        </div>
                        {payment.refund_amount && (
                          <div className="text-sm text-red-600">
                            Refunded: ${payment.refund_amount.toFixed(2)}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getMethodBadge(payment.payment_method)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(payment.status)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(payment.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end space-x-2">
                        <Link
                          href={`/admin/payments/${payment.id}`}
                          className="text-blue-600 hover:text-blue-900"
                        >
                          <Eye className="h-4 w-4" />
                        </Link>
                        {payment.status === 'COMPLETED' && (
                          <button
                            onClick={() => setRefundModal({ show: true, paymentId: payment.id })}
                            className="text-red-600 hover:text-red-900"
                          >
                            <RefreshCw className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredPayments.length === 0 && (
            <div className="text-center py-12">
              <CreditCard className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No payments found</h3>
              <p className="mt-1 text-sm text-gray-500">
                {searchTerm || statusFilter || methodFilter ? 'Try adjusting your search criteria.' : 'No payment transactions available yet.'}
              </p>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}