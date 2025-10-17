import AdminLayout from '@/components/admin/AdminLayout';
import { enhancedTourService } from '@/lib/services/enhancedTourService';
import { query } from '@/lib/db';
import DashboardStats from '@/components/admin/DashboardStats';
import RecentBookings from '@/components/admin/RecentBookings';
import RevenueChart from '@/components/admin/RevenueChart';
import PopularTours from '@/components/admin/PopularTours';
import ActivityFeed from '@/components/admin/ActivityFeed';
import { requireAdminAuth } from '@/lib/auth-helpers';

async function getDashboardData() {
  try {
    // Get key metrics
    const [
      totalBookingsResult,
      totalRevenueResult,
      activeCustomersResult,
      upcomingToursResult,
      recentBookingsResult,
      popularToursResult,
      recentActivityResult
    ] = await Promise.all([
      // Total bookings
      query('SELECT COUNT(*) as count FROM bookings'),
      
      // Total revenue
      query('SELECT SUM(total_amount) as total FROM bookings WHERE payment_status = \'PAID\''),
      
      // Active customers
      query('SELECT COUNT(DISTINCT customer_id) as count FROM bookings WHERE created_at >= date(\'now\', \'-30 days\')'),
      
      // Upcoming tours
      query(`
        SELECT COUNT(*) as count 
        FROM tour_schedules 
        WHERE departure_time > datetime('now') 
          AND status = 'SCHEDULED'
      `),
      
      // Recent bookings
      query(`
        SELECT 
          b.*,
          c.name as customer_name,
          c.email as customer_email,
          ti.name as tour_name,
          ts.departure_time,
          boat.name as boat_name
        FROM bookings b
        JOIN customers c ON b.customer_id = c.id
        JOIN tour_schedules ts ON b.tour_schedule_id = ts.id
        JOIN tour_items ti ON ts.tour_item_id = ti.id
        JOIN boats boat ON ts.boat_id = boat.id
        ORDER BY b.created_at DESC
        LIMIT 10
      `),
      
      // Popular tours
      query(`
        SELECT 
          ti.name,
          ti.featured_image,
          COUNT(b.id) as booking_count,
          SUM(b.total_amount) as total_revenue,
          AVG(b.total_amount) as avg_booking_value
        FROM tour_items ti
        LEFT JOIN tour_schedules ts ON ti.id = ts.tour_item_id
        LEFT JOIN bookings b ON ts.id = b.tour_schedule_id
        WHERE b.created_at >= date('now', '-30 days')
        GROUP BY ti.id, ti.name
        ORDER BY booking_count DESC
        LIMIT 5
      `),

      // Recent activity
      query(`
        SELECT 
          'booking' as type,
          'New booking: ' || ti.name as title,
          'Booked by ' || c.name || ' for ' || date(ts.departure_time) as description,
          datetime(b.created_at) as timestamp,
          c.name as user,
          b.total_amount as amount,
          b.id as activity_id
        FROM bookings b
        JOIN customers c ON b.customer_id = c.id
        JOIN tour_schedules ts ON b.tour_schedule_id = ts.id
        JOIN tour_items ti ON ts.tour_item_id = ti.id
        ORDER BY b.created_at DESC
        LIMIT 10
      `)
    ]);

    // Get upcoming schedules
    const upcomingSchedules = await enhancedTourService.getUpcomingSchedules(5);

    return {
      stats: {
        totalBookings: totalBookingsResult.rows[0]?.count || 0,
        totalRevenue: totalRevenueResult.rows[0]?.total || 0,
        activeCustomers: activeCustomersResult.rows[0]?.count || 0,
        upcomingTours: upcomingToursResult.rows[0]?.count || 0
      },
      recentBookings: recentBookingsResult.rows,
      popularTours: popularToursResult.rows,
      recentActivity: recentActivityResult.rows.map((activity: any) => ({
        id: activity.activity_id,
        type: activity.type,
        title: activity.title,
        description: activity.description,
        timestamp: new Date(activity.timestamp).toLocaleDateString(),
        user: activity.user,
        amount: activity.amount
      })),
      upcomingSchedules
    };
  } catch (error) {
    console.error('Error fetching dashboard data:', error);
    return {
      stats: {
        totalBookings: 0,
        totalRevenue: 0,
        activeCustomers: 0,
        upcomingTours: 0
      },
      recentBookings: [],
      popularTours: [],
      recentActivity: [],
      upcomingSchedules: []
    };
  }
}

export default async function AdminDashboard() {
  const dashboardData = await getDashboardData();

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Page header */}
        <div>
          <h2 className="text-2xl font-bold leading-7 text-gray-900 sm:truncate sm:text-3xl">
            Dashboard Overview
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Welcome back! Here's what's happening with your boat tours today.
          </p>
        </div>

        {/* Stats cards */}
        <DashboardStats stats={dashboardData.stats} />

        {/* Charts and metrics */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <RevenueChart />
          <PopularTours tours={dashboardData.popularTours} />
        </div>

        {/* Recent activity */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <RecentBookings bookings={dashboardData.recentBookings} />
          </div>
          <div>
            <UpcomingSchedules schedules={dashboardData.upcomingSchedules} />
          </div>
        </div>

        {/* Activity feed */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <ActivityFeed activities={dashboardData.recentActivity} />
          <div className="space-y-6">
            {/* Quick actions */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
                <div className="space-y-3">
                  <button className="w-full text-left px-4 py-3 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors">
                    <span className="text-sm font-medium text-blue-900">Add New Tour</span>
                    <p className="text-xs text-blue-700 mt-1">Create a new tour offering</p>
                  </button>
                  <button className="w-full text-left px-4 py-3 bg-green-50 border border-green-200 rounded-lg hover:bg-green-100 transition-colors">
                    <span className="text-sm font-medium text-green-900">Schedule Tours</span>
                    <p className="text-xs text-green-700 mt-1">Add upcoming tour dates</p>
                  </button>
                  <button className="w-full text-left px-4 py-3 bg-purple-50 border border-purple-200 rounded-lg hover:bg-purple-100 transition-colors">
                    <span className="text-sm font-medium text-purple-900">View Analytics</span>
                    <p className="text-xs text-purple-700 mt-1">Check detailed reports</p>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

// Component for upcoming schedules
function UpcomingSchedules({ schedules }: { schedules: any[] }) {
  return (
    <div className="bg-white shadow rounded-lg">
      <div className="px-4 py-5 sm:p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Upcoming Tours</h3>
        <div className="space-y-4">
          {schedules.map((schedule) => (
            <div key={schedule.id} className="flex items-center space-x-3">
              <div className="flex-shrink-0">
                <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center">
                  <span className="text-blue-600 font-semibold text-sm">
                    {new Date(schedule.departure_datetime).getDate()}
                  </span>
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {(schedule as any).tour_name}
                </p>
                <p className="text-sm text-gray-500">
                  {new Date(schedule.departure_datetime).toLocaleDateString()} at{' '}
                  {new Date(schedule.departure_datetime).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </p>
              </div>
              <div className="flex-shrink-0 text-sm text-gray-500">
                {schedule.available_spots} seats
              </div>
            </div>
          ))}
          {schedules.length === 0 && (
            <p className="text-sm text-gray-500 text-center py-4">
              No upcoming tours scheduled
            </p>
          )}
        </div>
      </div>
    </div>
  );
}