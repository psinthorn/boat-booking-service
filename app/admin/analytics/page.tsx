'use client';

import { useState, useEffect } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { 
  TrendingUp, 
  Users, 
  Ship, 
  DollarSign, 
  Calendar,
  BarChart3,
  PieChart,
  Activity,
  Clock,
  MapPin,
  Star,
  Download
} from 'lucide-react';

interface AnalyticsData {
  overview: {
    totalBookings: number;
    totalRevenue: number;
    activeCustomers: number;
    fleetUtilization: number;
    bookingGrowth: string;
    revenueGrowth: string;
    customerGrowth: string;
    utilizationChange: string;
  };
  bookingStats: {
    byStatus: Array<{ status: string; count: number; percentage: number }>;
    byMonth: Array<{ month: string; bookings: number; revenue: number }>;
    topTours: Array<{ name: string; bookings: number; revenue: number }>;
  };
  fleetStats: {
    byBoat: Array<{ name: string; bookings: number; utilization: number; revenue: number }>;
    maintenance: Array<{ status: string; count: number }>;
  };
  customerStats: {
    newCustomers: Array<{ month: string; count: number }>;
    topCustomers: Array<{ name: string; bookings: number; totalSpent: number }>;
    repeatRate: number;
  };
}

export default function AnalyticsPage() {
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('7d');
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);

  useEffect(() => {
    loadAnalytics();
  }, [timeRange]);

  const loadAnalytics = async () => {
    setLoading(true);
    try {
      // Simulate API call - replace with actual analytics API
      const mockData: AnalyticsData = {
        overview: {
          totalBookings: 1247,
          totalRevenue: 156780,
          activeCustomers: 892,
          fleetUtilization: 78,
          bookingGrowth: '+12%',
          revenueGrowth: '+8%',
          customerGrowth: '+23%',
          utilizationChange: '+5%'
        },
        bookingStats: {
          byStatus: [
            { status: 'Confirmed', count: 845, percentage: 67.8 },
            { status: 'Pending', count: 234, percentage: 18.8 },
            { status: 'Completed', count: 123, percentage: 9.9 },
            { status: 'Cancelled', count: 45, percentage: 3.6 }
          ],
          byMonth: [
            { month: 'Jan', bookings: 98, revenue: 12450 },
            { month: 'Feb', bookings: 112, revenue: 14200 },
            { month: 'Mar', bookings: 127, revenue: 16100 },
            { month: 'Apr', bookings: 145, revenue: 18900 },
            { month: 'May', bookings: 156, revenue: 19800 },
            { month: 'Jun', bookings: 178, revenue: 22300 }
          ],
          topTours: [
            { name: 'Sunset Island Cruise', bookings: 234, revenue: 35100 },
            { name: 'Fishing Adventure', bookings: 189, revenue: 28350 },
            { name: 'Snorkeling Paradise', bookings: 167, revenue: 25050 },
            { name: 'Private Yacht Charter', bookings: 89, revenue: 26700 }
          ]
        },
        fleetStats: {
          byBoat: [
            { name: 'Speedboat Express', bookings: 156, utilization: 85, revenue: 23400 },
            { name: 'Luxury Yacht', bookings: 89, utilization: 92, revenue: 31150 },
            { name: 'Sunset Dream', bookings: 134, utilization: 76, revenue: 20100 },
            { name: 'Adventure Seeker', bookings: 98, utilization: 68, revenue: 14700 }
          ],
          maintenance: [
            { status: 'Operational', count: 8 },
            { status: 'Maintenance', count: 2 },
            { status: 'Out of Service', count: 1 }
          ]
        },
        customerStats: {
          newCustomers: [
            { month: 'Jan', count: 45 },
            { month: 'Feb', count: 52 },
            { month: 'Mar', count: 68 },
            { month: 'Apr', count: 71 },
            { month: 'May', count: 89 },
            { month: 'Jun', count: 95 }
          ],
          topCustomers: [
            { name: 'John Smith', bookings: 12, totalSpent: 1850 },
            { name: 'Sarah Johnson', bookings: 9, totalSpent: 1420 },
            { name: 'Mike Wilson', bookings: 8, totalSpent: 1200 },
            { name: 'Emma Davis', bookings: 7, totalSpent: 980 }
          ],
          repeatRate: 34.5
        }
      };

      // Simulate loading delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      setAnalytics(mockData);
    } catch (error) {
      console.error('Error loading analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-lg text-gray-600">Loading analytics...</div>
        </div>
      </AdminLayout>
    );
  }

  if (!analytics) {
    return (
      <AdminLayout>
        <div className="text-center py-12">
          <Activity className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">Analytics unavailable</h3>
          <p className="mt-1 text-sm text-gray-500">Unable to load analytics data.</p>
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
            <h2 className="text-2xl font-bold leading-7 text-gray-900 sm:truncate sm:text-3xl">
              Analytics Dashboard
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Business insights and performance metrics
            </p>
          </div>
          <div className="mt-4 flex md:mt-0 md:ml-4 space-x-3">
            <select 
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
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

        {/* Overview Cards */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Calendar className="h-6 w-6 text-blue-400" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Total Bookings</dt>
                    <dd className="flex items-baseline">
                      <div className="text-2xl font-semibold text-gray-900">
                        {analytics.overview.totalBookings.toLocaleString()}
                      </div>
                      <div className="ml-2 flex items-baseline text-sm font-semibold text-green-600">
                        <TrendingUp className="h-4 w-4 mr-1" />
                        {analytics.overview.bookingGrowth}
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
                  <DollarSign className="h-6 w-6 text-green-400" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Total Revenue</dt>
                    <dd className="flex items-baseline">
                      <div className="text-2xl font-semibold text-gray-900">
                        ${analytics.overview.totalRevenue.toLocaleString()}
                      </div>
                      <div className="ml-2 flex items-baseline text-sm font-semibold text-green-600">
                        <TrendingUp className="h-4 w-4 mr-1" />
                        {analytics.overview.revenueGrowth}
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
                  <Users className="h-6 w-6 text-purple-400" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Active Customers</dt>
                    <dd className="flex items-baseline">
                      <div className="text-2xl font-semibold text-gray-900">
                        {analytics.overview.activeCustomers.toLocaleString()}
                      </div>
                      <div className="ml-2 flex items-baseline text-sm font-semibold text-green-600">
                        <TrendingUp className="h-4 w-4 mr-1" />
                        {analytics.overview.customerGrowth}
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
                  <Ship className="h-6 w-6 text-orange-400" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Fleet Utilization</dt>
                    <dd className="flex items-baseline">
                      <div className="text-2xl font-semibold text-gray-900">
                        {analytics.overview.fleetUtilization}%
                      </div>
                      <div className="ml-2 flex items-baseline text-sm font-semibold text-green-600">
                        <TrendingUp className="h-4 w-4 mr-1" />
                        {analytics.overview.utilizationChange}
                      </div>
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Booking Status Chart */}
          <div className="bg-white shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                Booking Status Distribution
              </h3>
              <div className="space-y-3">
                {analytics.bookingStats.byStatus.map((status, index) => (
                  <div key={index} className="flex items-center">
                    <div className="flex-1">
                      <div className="flex justify-between text-sm">
                        <span className="font-medium text-gray-900">{status.status}</span>
                        <span className="text-gray-500">{status.count} ({status.percentage}%)</span>
                      </div>
                      <div className="mt-1 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-blue-600 h-2 rounded-full" 
                          style={{ width: `${status.percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Monthly Revenue Chart */}
          <div className="bg-white shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                Monthly Revenue Trend
              </h3>
              <div className="mt-4">
                <div className="flex items-end space-x-2 h-40">
                  {analytics.bookingStats.byMonth.map((month, index) => (
                    <div key={index} className="flex-1 flex flex-col items-center">
                      <div 
                        className="bg-blue-500 rounded-t w-full"
                        style={{ 
                          height: `${(month.revenue / Math.max(...analytics.bookingStats.byMonth.map(m => m.revenue))) * 120}px`,
                          minHeight: '20px'
                        }}
                      ></div>
                      <div className="mt-2 text-xs font-medium text-gray-500">{month.month}</div>
                      <div className="text-xs text-gray-400">${(month.revenue / 1000).toFixed(0)}k</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Data Tables Row */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Top Tours */}
          <div className="bg-white shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                Top Performing Tours
              </h3>
              <div className="overflow-hidden">
                <table className="min-w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider py-2">Tour</th>
                      <th className="text-right text-xs font-medium text-gray-500 uppercase tracking-wider py-2">Bookings</th>
                      <th className="text-right text-xs font-medium text-gray-500 uppercase tracking-wider py-2">Revenue</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {analytics.bookingStats.topTours.map((tour, index) => (
                      <tr key={index}>
                        <td className="py-2 text-sm font-medium text-gray-900">{tour.name}</td>
                        <td className="py-2 text-sm text-gray-500 text-right">{tour.bookings}</td>
                        <td className="py-2 text-sm text-gray-500 text-right">${tour.revenue.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Fleet Performance */}
          <div className="bg-white shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                Fleet Performance
              </h3>
              <div className="overflow-hidden">
                <table className="min-w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider py-2">Boat</th>
                      <th className="text-right text-xs font-medium text-gray-500 uppercase tracking-wider py-2">Utilization</th>
                      <th className="text-right text-xs font-medium text-gray-500 uppercase tracking-wider py-2">Revenue</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {analytics.fleetStats.byBoat.map((boat, index) => (
                      <tr key={index}>
                        <td className="py-2 text-sm font-medium text-gray-900">{boat.name}</td>
                        <td className="py-2 text-sm text-gray-500 text-right">{boat.utilization}%</td>
                        <td className="py-2 text-sm text-gray-500 text-right">${boat.revenue.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Stats */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Maintenance Status */}
          <div className="bg-white shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                Fleet Maintenance Status
              </h3>
              <div className="space-y-3">
                {analytics.fleetStats.maintenance.map((status, index) => (
                  <div key={index} className="flex justify-between">
                    <span className="text-sm font-medium text-gray-900">{status.status}</span>
                    <span className="text-sm text-gray-500">{status.count} boats</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Customer Insights */}
          <div className="bg-white shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                Customer Insights
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm font-medium text-gray-900">Repeat Customer Rate</span>
                  <span className="text-sm text-gray-500">{analytics.customerStats.repeatRate}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm font-medium text-gray-900">New Customers (This Month)</span>
                  <span className="text-sm text-gray-500">
                    {analytics.customerStats.newCustomers[analytics.customerStats.newCustomers.length - 1]?.count || 0}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                Quick Actions
              </h3>
              <div className="space-y-3">
                <button className="w-full text-left px-3 py-2 text-sm text-blue-600 hover:bg-blue-50 rounded">
                  Generate Revenue Report
                </button>
                <button className="w-full text-left px-3 py-2 text-sm text-blue-600 hover:bg-blue-50 rounded">
                  Export Customer Data
                </button>
                <button className="w-full text-left px-3 py-2 text-sm text-blue-600 hover:bg-blue-50 rounded">
                  Schedule Fleet Maintenance
                </button>
                <button className="w-full text-left px-3 py-2 text-sm text-blue-600 hover:bg-blue-50 rounded">
                  View Detailed Analytics
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}