'use client';

import { useSession, signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { 
  BarChart3, 
  Users, 
  Ship, 
  Calendar,
  DollarSign,
  TrendingUp,
  Building,
  LogOut,
  Plus,
  Download,
  UserCheck
} from 'lucide-react';

export default function B2BDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === 'loading') return; // Still loading

    if (!session) {
      router.push('/auth/signin');
      return;
    }

    if (session.user.userType !== 'b2b') {
      router.push('/auth/signin');
      return;
    }
  }, [session, status, router]);

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!session || session.user.userType !== 'b2b') {
    return null;
  }

  const handleSignOut = () => {
    signOut({ callbackUrl: '/' });
  };

  const stats = [
    { 
      title: 'Total Bookings', 
      value: '234', 
      change: '+18%', 
      icon: Calendar,
      color: 'bg-blue-500'
    },
    { 
      title: 'Monthly Spend', 
      value: '$12,450', 
      change: '+15%', 
      icon: DollarSign,
      color: 'bg-green-500'
    },
    { 
      title: 'Team Members', 
      value: '45', 
      change: '+5%', 
      icon: Users,
      color: 'bg-purple-500'
    },
    { 
      title: 'Utilization Rate', 
      value: '92%', 
      change: '+12%', 
      icon: TrendingUp,
      color: 'bg-orange-500'
    },
  ];

  const recentBookings = [
    { 
      id: 1, 
      employee: 'Sarah Johnson', 
      boat: 'Executive Yacht', 
      date: '2024-01-18', 
      purpose: 'Client Meeting',
      status: 'Confirmed' 
    },
    { 
      id: 2, 
      employee: 'Mike Chen', 
      boat: 'Team Cruiser', 
      date: '2024-01-20', 
      purpose: 'Team Building',
      status: 'Pending' 
    },
    { 
      id: 3, 
      employee: 'Lisa Rodriguez', 
      boat: 'Conference Vessel', 
      date: '2024-01-22', 
      purpose: 'Board Meeting',
      status: 'Confirmed' 
    },
  ];

  const topEmployees = [
    { name: 'Sarah Johnson', bookings: 12, department: 'Sales' },
    { name: 'Mike Chen', bookings: 10, department: 'Marketing' },
    { name: 'Lisa Rodriguez', bookings: 8, department: 'Executive' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Business Dashboard</h1>
              <p className="text-gray-600">Welcome back, {session.user.name}</p>
            </div>
            <div className="flex items-center space-x-4">
              <button className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
                <Download className="h-4 w-4 mr-2" />
                Export Report
              </button>
              <button 
                onClick={() => router.push('/')}
                className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                <Plus className="h-4 w-4 mr-2" />
                New Booking
              </button>
              <button 
                onClick={handleSignOut}
                className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 bg-white shadow-sm min-h-screen">
          <nav className="p-6 space-y-2">
            <a href="#" className="flex items-center px-3 py-2 text-blue-600 bg-blue-50 rounded-lg">
              <BarChart3 className="h-5 w-5 mr-3" />
              Dashboard
            </a>
            <a href="#" className="flex items-center px-3 py-2 text-gray-700 hover:bg-gray-50 rounded-lg">
              <Calendar className="h-5 w-5 mr-3" />
              Team Bookings
            </a>
            <a href="#" className="flex items-center px-3 py-2 text-gray-700 hover:bg-gray-50 rounded-lg">
              <UserCheck className="h-5 w-5 mr-3" />
              Employee Management
            </a>
            <a href="#" className="flex items-center px-3 py-2 text-gray-700 hover:bg-gray-50 rounded-lg">
              <DollarSign className="h-5 w-5 mr-3" />
              Billing & Invoices
            </a>
            <a href="#" className="flex items-center px-3 py-2 text-gray-700 hover:bg-gray-50 rounded-lg">
              <BarChart3 className="h-5 w-5 mr-3" />
              Analytics
            </a>
            <a href="#" className="flex items-center px-3 py-2 text-gray-700 hover:bg-gray-50 rounded-lg">
              <Building className="h-5 w-5 mr-3" />
              Company Settings
            </a>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6">
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {stats.map((stat) => (
              <div key={stat.title} className="bg-white rounded-xl shadow-sm p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">{stat.title}</p>
                    <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                    <p className="text-sm text-green-600 mt-1">{stat.change}</p>
                  </div>
                  <div className={`${stat.color} p-3 rounded-lg`}>
                    <stat.icon className="h-6 w-6 text-white" />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Recent Team Bookings */}
            <div className="lg:col-span-2 bg-white rounded-xl shadow-sm">
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">Recent Team Bookings</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Employee
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Boat
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Purpose
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {recentBookings.map((booking) => (
                      <tr key={booking.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {booking.employee}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {booking.boat}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {booking.date}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {booking.purpose}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            booking.status === 'Confirmed' ? 'bg-green-100 text-green-800' :
                            booking.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-blue-100 text-blue-800'
                          }`}>
                            {booking.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Top Employees */}
            <div className="bg-white rounded-xl shadow-sm">
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">Top Employees</h2>
                <p className="text-sm text-gray-600">Most active this month</p>
              </div>
              <div className="p-6">
                <div className="space-y-4">
                  {topEmployees.map((employee, index) => (
                    <div key={employee.name} className="flex items-center">
                      <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-sm font-medium text-blue-600">#{index + 1}</span>
                      </div>
                      <div className="ml-3 flex-1">
                        <p className="text-sm font-medium text-gray-900">{employee.name}</p>
                        <p className="text-xs text-gray-500">{employee.department}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-gray-900">{employee.bookings}</p>
                        <p className="text-xs text-gray-500">bookings</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="mt-8 bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 text-left">
                <UserCheck className="h-8 w-8 text-blue-600 mb-2" />
                <h3 className="font-medium text-gray-900">Add Team Member</h3>
                <p className="text-sm text-gray-600">Invite new employees to the platform</p>
              </button>
              <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 text-left">
                <Calendar className="h-8 w-8 text-green-600 mb-2" />
                <h3 className="font-medium text-gray-900">Schedule Meeting</h3>
                <p className="text-sm text-gray-600">Book a boat for team meetings</p>
              </button>
              <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 text-left">
                <BarChart3 className="h-8 w-8 text-purple-600 mb-2" />
                <h3 className="font-medium text-gray-900">View Analytics</h3>
                <p className="text-sm text-gray-600">Detailed usage and cost reports</p>
              </button>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}