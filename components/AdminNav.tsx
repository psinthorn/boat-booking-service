// AdminNav Client Component with RBAC-based conditional rendering
'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';

interface AdminNavProps {
  userRole: 'SUPER_ADMIN' | 'INVENTORY_MANAGER' | 'AGENT' | 'FINANCE';
  permissions: {
    canManageInventory: boolean;
    canViewBookings: boolean;
    canManageBookings: boolean;
    canViewFinance: boolean;
    canManageUsers: boolean;
    canViewReports: boolean;
  };
}

export default function AdminNav({ userRole, permissions }: AdminNavProps) {
  const pathname = usePathname();

  const isActive = (path: string) => {
    if (path === '/admin' && pathname === '/admin') {
      return true;
    }
    return pathname.startsWith(path) && path !== '/admin';
  };

  const linkClass = (path: string) => {
    const baseClass = "flex items-center px-4 py-2 text-sm font-medium rounded-md transition-colors duration-200";
    const activeClass = "bg-blue-100 text-blue-900 border-r-2 border-blue-500";
    const inactiveClass = "text-gray-700 hover:bg-gray-100 hover:text-gray-900";
    
    return `${baseClass} ${isActive(path) ? activeClass : inactiveClass}`;
  };

  return (
    <nav className="space-y-2">
      {/* Dashboard - Always visible to all admin roles */}
      <Link href="/admin" className={linkClass('/admin')}>
        <svg className="mr-3 h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
          <path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1v-6zM14 9a1 1 0 00-1 1v6a1 1 0 001 1h2a1 1 0 001-1v-6a1 1 0 00-1-1h-2z" />
        </svg>
        <span>Dashboard</span>
      </Link>

      {/* Inventory Management - SUPER_ADMIN, INVENTORY_MANAGER */}
      {permissions.canManageInventory && (
        <Link href="/admin/inventory" className={linkClass('/admin/inventory')}>
          <svg className="mr-3 h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
            <path d="M4 4a2 2 0 00-2 2v1h16V6a2 2 0 00-2-2H4zM18 9H2v5a2 2 0 002 2h12a2 2 0 002-2V9zM4 13a1 1 0 011-1h1a1 1 0 110 2H5a1 1 0 01-1-1z" />
          </svg>
          <span>Inventory Management</span>
          {userRole === 'INVENTORY_MANAGER' && (
            <span className="ml-auto px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full font-medium">
              Primary
            </span>
          )}
        </Link>
      )}
      
      {/* Bookings - All roles can view, SUPER_ADMIN/INVENTORY_MANAGER/AGENT can manage */}
      {permissions.canViewBookings && (
        <Link href="/admin/bookings" className={linkClass('/admin/bookings')}>
          <svg className="mr-3 h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
          </svg>
          <span>Bookings</span>
          {!permissions.canManageBookings && (
            <span className="ml-auto px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded-full font-medium">
              View Only
            </span>
          )}
          {userRole === 'AGENT' && (
            <span className="ml-auto px-2 py-1 text-xs bg-green-100 text-green-800 rounded-full font-medium">
              Primary
            </span>
          )}
        </Link>
      )}
      
      {/* Payments & Finance - SUPER_ADMIN, FINANCE */}
      {permissions.canViewFinance && (
        <Link href="/admin/payments" className={linkClass('/admin/payments')}>
          <svg className="mr-3 h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
            <path d="M4 4a2 2 0 00-2 2v4a2 2 0 002 2V6h10a2 2 0 00-2-2H4zM14 6a2 2 0 012 2v4a2 2 0 01-2 2H6a2 2 0 01-2-2V8a2 2 0 012-2h8zM6 8a2 2 0 012 2v2a2 2 0 01-2 2H4a2 2 0 01-2-2v-2a2 2 0 012-2h2z" />
          </svg>
          <span>Payments & Finance</span>
          {userRole === 'FINANCE' && (
            <span className="ml-auto px-2 py-1 text-xs bg-green-100 text-green-800 rounded-full font-medium">
              Primary
            </span>
          )}
        </Link>
      )}

      {/* Reports & Analytics - SUPER_ADMIN, FINANCE, INVENTORY_MANAGER */}
      {permissions.canViewReports && (
        <Link href="/admin/reports" className={linkClass('/admin/reports')}>
          <svg className="mr-3 h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
            <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" />
          </svg>
          <span>Reports & Analytics</span>
        </Link>
      )}
      
      {/* User Management - SUPER_ADMIN only */}
      {permissions.canManageUsers && (
        <Link href="/admin/users" className={linkClass('/admin/users')}>
          <svg className="mr-3 h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
            <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" />
          </svg>
          <span>User Management</span>
          <span className="ml-auto px-2 py-1 text-xs bg-red-100 text-red-800 rounded-full font-medium">
            Admin Only
          </span>
        </Link>
      )}

      {/* Divider */}
      <div className="py-2">
        <div className="border-t border-gray-200"></div>
      </div>

      {/* Settings - All admin roles */}
      <Link href="/admin/settings" className={linkClass('/admin/settings')}>
        <svg className="mr-3 h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
        </svg>
        <span>Settings</span>
      </Link>

      {/* Role Information Footer */}
      <div className="pt-4 mt-4 border-t border-gray-200">
        <div className="px-4 py-3 bg-gray-50 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-900">Current Role</p>
              <p className="text-xs text-gray-600 capitalize">
                {userRole.replace('_', ' ').toLowerCase()}
              </p>
            </div>
            <div className="flex items-center">
              {userRole === 'SUPER_ADMIN' && (
                <div className="w-2 h-2 bg-red-400 rounded-full" title="Super Admin"></div>
              )}
              {userRole === 'INVENTORY_MANAGER' && (
                <div className="w-2 h-2 bg-blue-400 rounded-full" title="Inventory Manager"></div>
              )}
              {userRole === 'FINANCE' && (
                <div className="w-2 h-2 bg-green-400 rounded-full" title="Finance Officer"></div>
              )}
              {userRole === 'AGENT' && (
                <div className="w-2 h-2 bg-yellow-400 rounded-full" title="Customer Agent"></div>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}