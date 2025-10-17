import { ReactNode } from 'react';
import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../api/auth/[...nextauth]/route';
import AdminNav from '../../components/AdminNav';

// Define authorized admin roles
const AUTHORIZED_ROLES = [
  'SUPER_ADMIN',
  'INVENTORY_MANAGER', 
  'AGENT',
  'FINANCE'
] as const;

type AuthorizedRole = typeof AUTHORIZED_ROLES[number];

// Extend session type to include role
interface ExtendedSession {
  user: {
    id: string;
    email: string;
    name: string;
    role: string;
  };
}

// Admin Layout & RBAC Protection (Phase 5)
interface AdminLayoutProps {
  children: ReactNode;
}

export default async function AdminLayout({ children }: AdminLayoutProps) {
  // Step 1: Get session using NextAuth.js server session
  const session = await getServerSession(authOptions) as ExtendedSession | null;
  
  console.log('Admin layout - Session check:', {
    hasSession: !!session,
    userEmail: session?.user?.email,
    userRole: session?.user?.role
  });

  // Step 2: Check authentication - redirect to /login if unauthenticated
  if (!session || !session.user) {
    console.log('No session found, redirecting to login');
    redirect('/login');
  }

  // Step 3: Check authorization - redirect to /forbidden if role is unauthorized
  const userRole = session.user.role as AuthorizedRole;
  
  if (!userRole || !AUTHORIZED_ROLES.includes(userRole)) {
    console.log('Unauthorized role:', userRole, 'redirecting to forbidden');
    redirect('/forbidden');
  }

  // Step 4: Log successful access
  console.log('Admin access granted:', {
    userId: session.user.id,
    email: session.user.email,
    role: userRole
  });

  // Determine user permissions based on role
  const permissions = {
    canManageInventory: ['SUPER_ADMIN', 'INVENTORY_MANAGER'].includes(userRole),
    canViewBookings: ['SUPER_ADMIN', 'INVENTORY_MANAGER', 'AGENT', 'FINANCE'].includes(userRole),
    canManageBookings: ['SUPER_ADMIN', 'INVENTORY_MANAGER', 'AGENT'].includes(userRole),
    canViewFinance: ['SUPER_ADMIN', 'FINANCE'].includes(userRole),
    canManageUsers: ['SUPER_ADMIN'].includes(userRole),
    canViewReports: ['SUPER_ADMIN', 'FINANCE', 'INVENTORY_MANAGER'].includes(userRole)
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Admin Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-bold text-gray-900">
                🚢 Boat Booking Admin
              </h1>
            </div>
            
            {/* User Info & Logout */}
            <div className="flex items-center space-x-4">
              <div className="text-sm text-gray-700">
                <span className="font-medium">{session.user.name}</span>
                <span className="ml-2 px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">
                  {userRole.replace('_', ' ')}
                </span>
              </div>
              <button
                className="text-sm text-gray-500 hover:text-gray-700"
                onClick={() => {
                  // TODO: Implement logout functionality
                  console.log('Logout clicked');
                }}
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar Navigation */}
        <aside className="w-64 bg-white shadow-md min-h-screen">
          <div className="p-4">
            <nav className="space-y-2">
              <AdminNav 
                userRole={userRole}
                permissions={permissions}
              />
            </nav>
          </div>
          
          {/* Role-based Quick Actions */}
          <div className="p-4 border-t border-gray-200">
            <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-3">
              Quick Actions
            </h3>
            <div className="space-y-2">
              {permissions.canManageInventory && (
                <a
                  href="/admin/inventory/add"
                  className="block text-sm text-blue-600 hover:text-blue-800"
                >
                  + Add New Trip
                </a>
              )}
              {permissions.canManageBookings && (
                <a
                  href="/admin/bookings/search"
                  className="block text-sm text-blue-600 hover:text-blue-800"
                >
                  🔍 Search Bookings
                </a>
              )}
              {permissions.canViewReports && (
                <a
                  href="/admin/reports/daily"
                  className="block text-sm text-blue-600 hover:text-blue-800"
                >
                  📊 Daily Report
                </a>
              )}
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 p-6">
          {/* Page Header with Breadcrumb */}
          <div className="mb-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  Admin Dashboard
                </h2>
                <p className="text-gray-600">
                  Welcome back, {session.user.name}
                </p>
              </div>
              
              {/* Role-specific notifications */}
              <div className="flex items-center space-x-4">
                {userRole === 'SUPER_ADMIN' && (
                  <div className="bg-red-50 border border-red-200 rounded-md p-3">
                    <p className="text-sm text-red-800">
                      🔧 System Admin Access Active
                    </p>
                  </div>
                )}
                {userRole === 'FINANCE' && (
                  <div className="bg-green-50 border border-green-200 rounded-md p-3">
                    <p className="text-sm text-green-800">
                      💰 Financial Access Active
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Page Content */}
          <div className="bg-white rounded-lg shadow">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}