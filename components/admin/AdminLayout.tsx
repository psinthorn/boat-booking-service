'use client';

import { useState, Fragment } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { signOut } from 'next-auth/react';
import { Menu, Transition } from '@headlessui/react';
import { 
  LayoutDashboard, 
  Calendar, 
  Users, 
  Ship,
  CreditCard,
  Settings,
  LogOut,
  Menu as MenuIcon,
  X,
  BarChart3,
  MapPin,
  Star,
  Bell,
  User,
  ChevronDown,
  BookOpen
} from 'lucide-react';
import useRBAC from '@/hooks/useRBAC';

interface AdminLayoutProps {
  children: React.ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const rbac = useRBAC();

  // Get accessible navigation based on user role
  const navigation = rbac.getAccessibleNavigation();

  const handleSignOut = async () => {
    await signOut({ 
      redirect: true,
      callbackUrl: '/auth/signin'
    });
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Mobile sidebar */}
      <Transition.Root show={sidebarOpen} as={Fragment}>
        <div className="relative z-50 lg:hidden">
          <Transition.Child
            as={Fragment}
            enter="transition-opacity ease-linear duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="transition-opacity ease-linear duration-300"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-gray-600/75" onClick={() => setSidebarOpen(false)} />
          </Transition.Child>

          <div className="fixed inset-0 flex">
            <Transition.Child
              as={Fragment}
              enter="transition ease-in-out duration-300 transform"
              enterFrom="-translate-x-full"
              enterTo="translate-x-0"
              leave="transition ease-in-out duration-300 transform"
              leaveFrom="translate-x-0"
              leaveTo="-translate-x-full"
            >
              <div className="relative mr-16 flex w-full max-w-xs flex-1">
                <Transition.Child
                  as={Fragment}
                  enter="ease-in-out duration-300"
                  enterFrom="opacity-0"
                  enterTo="opacity-100"
                  leave="ease-in-out duration-300"
                  leaveFrom="opacity-100"
                  leaveTo="opacity-0"
                >
                  <div className="absolute left-full top-0 flex w-16 justify-center pt-5">
                    <button type="button" className="-m-2.5 p-2.5" onClick={() => setSidebarOpen(false)}>
                      <span className="sr-only">Close sidebar</span>
                      <X className="h-6 w-6 text-white" aria-hidden="true" />
                    </button>
                  </div>
                </Transition.Child>
                <AdminSidebar navigation={navigation} />
              </div>
            </Transition.Child>
          </div>
        </div>
      </Transition.Root>

      {/* Desktop sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col">
        <AdminSidebar navigation={navigation} onSignOut={handleSignOut} />
      </div>

      {/* Main content */}
      <div className="lg:pl-64">
        {/* Header */}
        <div className="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-x-4 border-b border-gray-200 bg-white px-4 shadow-sm sm:gap-x-6 sm:px-6 lg:px-8">
          <button
            type="button"
            className="-m-2.5 p-2.5 text-gray-700 lg:hidden"
            onClick={() => setSidebarOpen(true)}
          >
            <MenuIcon className="h-6 w-6" aria-hidden="true" />
          </button>

          <div className="h-6 w-px bg-gray-200 lg:hidden" aria-hidden="true" />

          <div className="flex flex-1 gap-x-4 self-stretch lg:gap-x-6">
            <div className="flex items-center gap-x-4 lg:gap-x-6">
              <h1 className="text-lg font-semibold text-gray-900">
                {getPageTitle(pathname, navigation)}
              </h1>
            </div>
            
            <div className="ml-auto flex items-center gap-x-4 lg:gap-x-6">
              {/* Notifications */}
              <button type="button" className="-m-2.5 p-2.5 text-gray-400 hover:text-gray-500">
                <Bell className="h-6 w-6" aria-hidden="true" />
              </button>

              {/* Profile dropdown */}
              <Menu as="div" className="relative">
                <Menu.Button className="-m-1.5 flex items-center p-1.5 text-sm leading-6 text-gray-900 hover:bg-gray-50 rounded-md">
                  <span className="sr-only">Open user menu</span>
                  <div className="h-8 w-8 rounded-full bg-blue-600 flex items-center justify-center">
                    <span className="text-white font-medium text-sm">
                      {rbac.user?.name?.[0]?.toUpperCase() || 'A'}
                    </span>
                  </div>
                  <span className="hidden lg:flex lg:items-center">
                    <span className="ml-4 text-sm font-semibold leading-6 text-gray-900">
                      {rbac.user?.name || 'Admin User'}
                    </span>
                    <ChevronDown className="ml-2 h-4 w-4 text-gray-400" aria-hidden="true" />
                  </span>
                </Menu.Button>

                <Transition
                  as={Fragment}
                  enter="transition ease-out duration-100"
                  enterFrom="transform opacity-0 scale-95"
                  enterTo="transform opacity-100 scale-100"
                  leave="transition ease-in duration-75"
                  leaveFrom="transform opacity-100 scale-100"
                  leaveTo="transform opacity-0 scale-95"
                >
                  <Menu.Items className="absolute right-0 z-10 mt-2.5 w-48 origin-top-right rounded-md bg-white py-2 shadow-lg ring-1 ring-gray-900/5 focus:outline-none">
                    <div className="px-3 py-2 border-b border-gray-100">
                      <p className="text-sm font-medium text-gray-900">{rbac.user?.name}</p>
                      <p className="text-xs text-gray-500">{rbac.user?.email}</p>
                      <p className="text-xs text-blue-600 font-medium">{rbac.role}</p>
                    </div>
                    
                    <Menu.Item>
                      {({ active }) => (
                        <Link
                          href="/admin/profile"
                          className={`${
                            active ? 'bg-gray-50' : ''
                          } flex items-center px-3 py-2 text-sm text-gray-700`}
                        >
                          <User className="mr-3 h-4 w-4" aria-hidden="true" />
                          Your Profile
                        </Link>
                      )}
                    </Menu.Item>
                    
                    <Menu.Item>
                      {({ active }) => (
                        <Link
                          href="/admin/settings"
                          className={`${
                            active ? 'bg-gray-50' : ''
                          } flex items-center px-3 py-2 text-sm text-gray-700`}
                        >
                          <Settings className="mr-3 h-4 w-4" aria-hidden="true" />
                          Settings
                        </Link>
                      )}
                    </Menu.Item>
                    
                    <div className="border-t border-gray-100 my-1" />
                    
                    <Menu.Item>
                      {({ active }) => (
                        <button
                          onClick={handleSignOut}
                          className={`${
                            active ? 'bg-gray-50' : ''
                          } flex w-full items-center px-3 py-2 text-sm text-gray-700`}
                        >
                          <LogOut className="mr-3 h-4 w-4" aria-hidden="true" />
                          Sign out
                        </button>
                      )}
                    </Menu.Item>
                  </Menu.Items>
                </Transition>
              </Menu>
            </div>
          </div>
        </div>

        {/* Page content - Mobile optimized */}
        <main className="py-6 safe-bottom">
          <div className="px-4 sm:px-6 lg:px-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

interface AdminSidebarProps {
  navigation: any[];
  onSignOut?: () => void;
}

function AdminSidebar({ navigation, onSignOut }: AdminSidebarProps) {
  const pathname = usePathname();
  const rbac = useRBAC();

  // Icon mapping for navigation items
  const iconMap: Record<string, any> = {
    'Dashboard': LayoutDashboard,
    'Bookings': Calendar,
    'Customers': Users,
    'Tours & Schedules': MapPin,
    'Boats': Ship,
    'Analytics': BarChart3,
    'Reviews': Star,
    'Payments': CreditCard,
    'Settings': Settings,
    'Documentation': BookOpen,
  };

  return (
    <div className="flex grow flex-col gap-y-5 overflow-y-auto border-r border-gray-200 bg-white px-6 pb-4">
      <div className="flex h-16 shrink-0 items-center">
        <div className="flex items-center">
          <Ship className="h-8 w-8 text-blue-600" />
          <span className="ml-2 text-xl font-bold text-gray-900">Boat Admin</span>
        </div>
      </div>
      
      <nav className="flex flex-1 flex-col">
        <ul role="list" className="flex flex-1 flex-col gap-y-7">
          <li>
            <ul role="list" className="-mx-2 space-y-1">
              {navigation.map((item) => {
                const isActive = pathname === item.href || 
                  (item.href !== '/admin' && pathname.startsWith(item.href));
                
                const IconComponent = iconMap[item.name] || LayoutDashboard;
                
                return (
                  <li key={item.name}>
                    <Link
                      href={item.href}
                      className={`
                        group flex gap-x-3 rounded-md p-2 text-sm leading-6 font-semibold
                        ${isActive
                          ? 'bg-blue-50 text-blue-600'
                          : 'text-gray-700 hover:text-blue-600 hover:bg-gray-50'
                        }
                      `}
                    >
                      <IconComponent
                        className={`h-6 w-6 shrink-0 ${
                          isActive ? 'text-blue-600' : 'text-gray-400 group-hover:text-blue-600'
                        }`}
                        aria-hidden="true"
                      />
                      {item.name}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </li>
          
          {/* User info and role display */}
          <li className="mt-auto">
            <div className="-mx-2 p-2 border-t border-gray-200">
              <div className="flex items-center text-xs text-gray-500">
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{rbac.user?.name}</p>
                  <p className="text-blue-600">{rbac.role}</p>
                </div>
              </div>
            </div>
            
            {onSignOut && (
              <button
                onClick={onSignOut}
                className="group -mx-2 flex w-full gap-x-3 rounded-md p-2 text-sm font-semibold leading-6 text-gray-700 hover:bg-gray-50 hover:text-blue-600"
              >
                <LogOut className="h-6 w-6 shrink-0 text-gray-400 group-hover:text-blue-600" aria-hidden="true" />
                Sign out
              </button>
            )}
          </li>
        </ul>
      </nav>
    </div>
  );
}

function getPageTitle(pathname: string, navigation: any[]): string {
  const item = navigation.find(nav => 
    pathname === nav.href || (nav.href !== '/admin' && pathname.startsWith(nav.href))
  );
  return item?.name || 'Admin Dashboard';
}