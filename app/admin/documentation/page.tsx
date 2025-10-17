'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { redirect } from 'next/navigation';
import AdminLayout from '@/components/admin/AdminLayout';
import { 
  BookOpen, 
  Shield, 
  FileText,
  ChevronRight,
  ChevronDown,
  Box,
  Users,
  Settings,
  BarChart3,
  Smartphone,
  Lock,
  Rocket
} from 'lucide-react';
import { PermissionGate } from '@/hooks/useRBAC';
import { Permission } from '@/lib/rbac';

interface DocumentationSection {
  id: string;
  title: string;
  icon: React.ComponentType<any>;
  description: string;
  content: React.ReactNode;
  permissions?: Permission[];
}

export default function DocumentationPage() {
  const { data: session } = useSession();
  const [activeSection, setActiveSection] = useState<string>('overview');
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['overview']));

  if (!session?.user) {
    redirect('/auth/signin');
  }

  const toggleSection = (sectionId: string) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(sectionId)) {
      newExpanded.delete(sectionId);
    } else {
      newExpanded.add(sectionId);
    }
    setExpandedSections(newExpanded);
  };

  const sections: DocumentationSection[] = [
    {
      id: 'overview',
      title: 'Project Overview',
      icon: BookOpen,
      description: 'Complete system overview and architecture',
      content: (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-lg border border-blue-200">
            <h3 className="text-xl font-semibold text-blue-900 mb-3">🚢 Boat Booking Service</h3>
            <p className="text-blue-800 mb-4">
              A comprehensive, enterprise-grade web application built with Next.js 15, TypeScript, and modern web technologies. 
              Provides a complete solution for marine tour businesses to manage bookings, customers, boats, tours, and operations 
              with advanced role-based access control.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              <div className="bg-white p-4 rounded border border-blue-200">
                <h4 className="font-semibold text-blue-900 mb-2">🎯 Core Purpose</h4>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>• Customer-facing boat tour booking</li>
                  <li>• Complete business management dashboard</li>
                  <li>• Mobile-first with PWA capabilities</li>
                  <li>• Enterprise RBAC and security</li>
                </ul>
              </div>
              <div className="bg-white p-4 rounded border border-blue-200">
                <h4 className="font-semibold text-blue-900 mb-2">🏆 Key Features</h4>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>• PayPal payment integration</li>
                  <li>• 5-tier RBAC with 58 permissions</li>
                  <li>• Mobile-first responsive design</li>
                  <li>• Real-time booking management</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'architecture',
      title: 'System Architecture',
      icon: Box,
      description: 'Technology stack and project structure',
      content: (
        <div className="space-y-6">
          <div className="bg-gray-50 p-6 rounded-lg border">
            <h3 className="text-xl font-semibold mb-4">🏗️ Technology Stack</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white p-4 rounded border">
                <h4 className="font-semibold text-green-700 mb-2">Frontend</h4>
                <ul className="text-sm space-y-1">
                  <li>• Next.js 15 + App Router</li>
                  <li>• TypeScript</li>
                  <li>• Tailwind CSS</li>
                  <li>• Headless UI</li>
                </ul>
              </div>
              <div className="bg-white p-4 rounded border">
                <h4 className="font-semibold text-blue-700 mb-2">Backend</h4>
                <ul className="text-sm space-y-1">
                  <li>• Next.js API Routes</li>
                  <li>• Server Actions</li>
                  <li>• SQLite/PostgreSQL</li>
                  <li>• Connection Pooling</li>
                </ul>
              </div>
              <div className="bg-white p-4 rounded border">
                <h4 className="font-semibold text-purple-700 mb-2">Integrations</h4>
                <ul className="text-sm space-y-1">
                  <li>• NextAuth.js</li>
                  <li>• PayPal SDK</li>
                  <li>• PWA Manifest</li>
                  <li>• Touch Gestures</li>
                </ul>
              </div>
            </div>
          </div>
          
          <div className="bg-gray-50 p-6 rounded-lg border">
            <h3 className="text-xl font-semibold mb-4">📁 Project Structure</h3>
            <div className="bg-gray-900 text-green-400 p-4 rounded text-sm font-mono overflow-x-auto">
              <pre>{`boat-booking-service/
├── app/                    # Next.js 13+ App Router
│   ├── (auth)/            # Authentication pages
│   ├── admin/             # Admin dashboard
│   ├── api/               # API routes
│   └── globals.css        # Mobile-first styles
├── components/            # Reusable UI components
│   ├── admin/            # Admin-specific components
│   ├── landing/          # Landing page components
│   └── ui/               # Mobile-optimized UI library
├── lib/                  # Core business logic
│   ├── services/         # Business service layers
│   ├── rbac.ts          # Role-based access control
│   └── db.ts            # Database connection
├── hooks/                # Custom React hooks
├── types/                # TypeScript definitions
└── public/               # Static assets + PWA`}</pre>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'rbac',
      title: 'RBAC System',
      icon: Shield,
      description: '5-tier role system with 58 permissions',
      permissions: [Permission.VIEW_SETTINGS],
      content: (
        <div className="space-y-6">
          <div className="bg-red-50 p-6 rounded-lg border border-red-200">
            <h3 className="text-xl font-semibold text-red-900 mb-4">🔐 Role-Based Access Control</h3>
            <p className="text-red-800 mb-4">
              Enterprise-grade 5-tier RBAC system with 58 granular permissions across 9 functional categories.
            </p>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h4 className="font-semibold text-red-900">👥 Role Hierarchy</h4>
                <div className="space-y-2">
                  {[
                    { role: 'SUPER_ADMIN', level: 5, color: 'red', desc: 'System Owner', perms: '58/58' },
                    { role: 'ADMIN', level: 4, color: 'orange', desc: 'Business Owner', perms: '50/58' },
                    { role: 'MANAGER', level: 3, color: 'yellow', desc: 'Operations Manager', perms: '35/58' },
                    { role: 'STAFF', level: 2, color: 'green', desc: 'Front-line Staff', perms: '18/58' },
                    { role: 'VIEWER', level: 1, color: 'blue', desc: 'Read-only Access', perms: '4/58' }
                  ].map((role) => (
                    <div key={role.role} className={`bg-${role.color}-100 border border-${role.color}-200 p-3 rounded flex justify-between items-center`}>
                      <div>
                        <span className={`font-semibold text-${role.color}-900`}>{role.role}</span>
                        <span className={`text-sm text-${role.color}-700 ml-2`}>({role.desc})</span>
                      </div>
                      <span className={`text-xs bg-${role.color}-200 text-${role.color}-800 px-2 py-1 rounded`}>
                        {role.perms}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="space-y-4">
                <h4 className="font-semibold text-red-900">🎯 Permission Categories</h4>
                <div className="grid grid-cols-1 gap-2 text-sm">
                  {[
                    { category: 'Dashboard & Analytics', count: 2 },
                    { category: 'Booking Management', count: 6 },
                    { category: 'Customer Management', count: 5 },
                    { category: 'Tour Management', count: 5 },
                    { category: 'Boat Management', count: 5 },
                    { category: 'Payment & Financial', count: 3 },
                    { category: 'Review Management', count: 4 },
                    { category: 'System Settings', count: 5 },
                    { category: 'Advanced Operations', count: 4 }
                  ].map((cat) => (
                    <div key={cat.category} className="bg-white border border-red-200 p-2 rounded flex justify-between">
                      <span className="text-red-800">{cat.category}</span>
                      <span className="text-red-600 font-semibold">{cat.count}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'mobile',
      title: 'Mobile-First Design',
      icon: Smartphone,
      description: 'PWA with touch optimization and responsive design',
      content: (
        <div className="space-y-6">
          <div className="bg-purple-50 p-6 rounded-lg border border-purple-200">
            <h3 className="text-xl font-semibold text-purple-900 mb-4">📱 Mobile-First Architecture</h3>
            <p className="text-purple-800 mb-4">
              Comprehensive mobile-first transformation with PWA capabilities, touch gestures, and responsive design.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white p-4 rounded border border-purple-200">
                <h4 className="font-semibold text-purple-900 mb-3">🎨 Design Features</h4>
                <ul className="text-sm text-purple-800 space-y-1">
                  <li>• Mobile-first Tailwind CSS configuration</li>
                  <li>• Touch-friendly 44px minimum targets</li>
                  <li>• Safe area support for notched devices</li>
                  <li>• Responsive breakpoints: xs to xl</li>
                  <li>• Mobile-optimized typography scales</li>
                </ul>
              </div>
              
              <div className="bg-white p-4 rounded border border-purple-200">
                <h4 className="font-semibold text-purple-900 mb-3">⚡ Interactive Features</h4>
                <ul className="text-sm text-purple-800 space-y-1">
                  <li>• Touch gesture system (swipe, tap, pinch)</li>
                  <li>• Pull-to-refresh functionality</li>
                  <li>• Mobile keyboard optimization</li>
                  <li>• PWA installation capability</li>
                  <li>• Offline-ready service worker</li>
                </ul>
              </div>
            </div>
            
            <div className="mt-6 bg-white p-4 rounded border border-purple-200">
              <h4 className="font-semibold text-purple-900 mb-3">🧩 Mobile Components</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div>
                  <h5 className="font-semibold text-purple-800">MobileDataTable</h5>
                  <p className="text-purple-700">Cards on mobile, tables on desktop</p>
                </div>
                <div>
                  <h5 className="font-semibold text-purple-800">MobileForm</h5>
                  <p className="text-purple-700">Touch-optimized form controls</p>
                </div>
                <div>
                  <h5 className="font-semibold text-purple-800">Touch Navigation</h5>
                  <p className="text-purple-700">Gesture-based menu system</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'features',
      title: 'System Features',
      icon: BarChart3,
      description: 'Complete feature breakdown and capabilities',
      content: (
        <div className="space-y-6">
          <div className="bg-green-50 p-6 rounded-lg border border-green-200">
            <h3 className="text-xl font-semibold text-green-900 mb-4">🎯 System Capabilities</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                {
                  title: '📅 Booking Management',
                  features: ['Create/modify bookings', 'Payment processing', 'Cancellation handling', 'Customer notifications', 'Availability tracking']
                },
                {
                  title: '👥 Customer Management', 
                  features: ['Customer profiles', 'Booking history', 'Communication logs', 'Data export', 'Privacy compliance']
                },
                {
                  title: '⛵ Tour Management',
                  features: ['Tour catalog', 'Schedule management', 'Pricing controls', 'Capacity planning', 'Publishing system']
                },
                {
                  title: '🚤 Fleet Management',
                  features: ['Boat inventory', 'Maintenance tracking', 'Safety compliance', 'Utilization analytics', 'Status monitoring']
                },
                {
                  title: '💳 Payment System',
                  features: ['PayPal integration', 'Refund processing', 'Transaction logs', 'Financial reporting', 'Webhook handling']
                },
                {
                  title: '⭐ Review System',
                  features: ['Customer feedback', 'Review moderation', 'Response management', 'Sentiment tracking', 'Service insights']
                }
              ].map((section) => (
                <div key={section.title} className="bg-white p-4 rounded border border-green-200">
                  <h4 className="font-semibold text-green-900 mb-2">{section.title}</h4>
                  <ul className="text-sm text-green-800 space-y-1">
                    {section.features.map((feature, idx) => (
                      <li key={idx}>• {feature}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
          
          <div className="bg-green-50 p-6 rounded-lg border border-green-200">
            <h3 className="text-xl font-semibold text-green-900 mb-4">✅ Implementation Status</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white p-4 rounded border border-green-200">
                <h4 className="font-semibold text-green-900 mb-3">Completed Features</h4>
                <div className="space-y-2 text-sm">
                  {[
                    'Authentication System',
                    'RBAC Implementation', 
                    'Mobile-First Design',
                    'Admin Dashboard',
                    'Payment Integration',
                    'Database Architecture',
                    'Landing Page',
                    'Booking Management',
                    'Customer Management'
                  ].map((feature) => (
                    <div key={feature} className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-green-800">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="bg-white p-4 rounded border border-green-200">
                <h4 className="font-semibold text-green-900 mb-3">Enhancement Opportunities</h4>
                <div className="space-y-2 text-sm">
                  {[
                    'Real-time Notifications',
                    'Advanced Analytics',
                    'Multi-language Support',
                    'API Documentation',
                    'Testing Suite',
                    'Performance Monitoring',
                    'Advanced Search',
                    'Email Templates',
                    'Report Generation'
                  ].map((feature) => (
                    <div key={feature} className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                      <span className="text-green-800">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'security',
      title: 'Security & Compliance',
      icon: Lock,
      description: 'Security architecture and compliance features',
      permissions: [Permission.VIEW_SETTINGS],
      content: (
        <div className="space-y-6">
          <div className="bg-yellow-50 p-6 rounded-lg border border-yellow-200">
            <h3 className="text-xl font-semibold text-yellow-900 mb-4">🔒 Security Architecture</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white p-4 rounded border border-yellow-200">
                <h4 className="font-semibold text-yellow-900 mb-3">🛡️ Defense in Depth</h4>
                <ul className="text-sm text-yellow-800 space-y-2">
                  <li>• <strong>Client-side Protection:</strong> PermissionGate components</li>
                  <li>• <strong>Server-side Validation:</strong> API route permission checks</li>
                  <li>• <strong>Database Security:</strong> Parameterized queries, connection pooling</li>
                  <li>• <strong>Session Management:</strong> Secure NextAuth.js implementation</li>
                  <li>• <strong>Input Validation:</strong> TypeScript type checking</li>
                </ul>
              </div>
              
              <div className="bg-white p-4 rounded border border-yellow-200">
                <h4 className="font-semibold text-yellow-900 mb-3">🔐 Access Control</h4>
                <ul className="text-sm text-yellow-800 space-y-2">
                  <li>• <strong>Principle of Least Privilege:</strong> Minimal necessary access</li>
                  <li>• <strong>Role-based Authorization:</strong> 58 granular permissions</li>
                  <li>• <strong>Component Protection:</strong> UI element access control</li>
                  <li>• <strong>API Security:</strong> Endpoint permission validation</li>
                  <li>• <strong>Session Security:</strong> Secure token handling</li>
                </ul>
              </div>
            </div>
            
            <div className="mt-6 bg-white p-4 rounded border border-yellow-200">
              <h4 className="font-semibold text-yellow-900 mb-3">📊 Compliance Features</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div>
                  <h5 className="font-semibold text-yellow-800">Audit Trail</h5>
                  <p className="text-yellow-700">Complete action logging and user tracking</p>
                </div>
                <div>
                  <h5 className="font-semibold text-yellow-800">Data Protection</h5>
                  <p className="text-yellow-700">Customer data privacy and security</p>
                </div>
                <div>
                  <h5 className="font-semibold text-yellow-800">Access Monitoring</h5>
                  <p className="text-yellow-700">Failed attempts and security alerts</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'deployment',
      title: 'Deployment & Operations',
      icon: Rocket,
      description: 'Production deployment and operational guidelines',
      permissions: [Permission.VIEW_SETTINGS],
      content: (
        <div className="space-y-6">
          <div className="bg-indigo-50 p-6 rounded-lg border border-indigo-200">
            <h3 className="text-xl font-semibold text-indigo-900 mb-4">🚀 Production Readiness</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white p-4 rounded border border-indigo-200">
                <h4 className="font-semibold text-indigo-900 mb-3">🌐 Environment Setup</h4>
                <ul className="text-sm text-indigo-800 space-y-1">
                  <li>• Database credentials and connections</li>
                  <li>• NextAuth.js secure configuration</li>
                  <li>• PayPal production credentials</li>
                  <li>• Environment variable validation</li>
                  <li>• SSL/TLS certificate setup</li>
                </ul>
              </div>
              
              <div className="bg-white p-4 rounded border border-indigo-200">
                <h4 className="font-semibold text-indigo-900 mb-3">📊 Monitoring & Maintenance</h4>
                <ul className="text-sm text-indigo-800 space-y-1">
                  <li>• Application health checks</li>
                  <li>• Performance monitoring ready</li>
                  <li>• Error tracking and alerting</li>
                  <li>• Database backup systems</li>
                  <li>• Log aggregation and analysis</li>
                </ul>
              </div>
            </div>
            
            <div className="mt-6 bg-white p-4 rounded border border-indigo-200">
              <h4 className="font-semibold text-indigo-900 mb-3">⚡ Performance Features</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div>
                  <h5 className="font-semibold text-indigo-800">Optimization</h5>
                  <p className="text-indigo-700">Next.js performance features, image optimization</p>
                </div>
                <div>
                  <h5 className="font-semibold text-indigo-800">Caching</h5>
                  <p className="text-indigo-700">Strategic caching for improved response times</p>
                </div>
                <div>
                  <h5 className="font-semibold text-indigo-800">Mobile Performance</h5>
                  <p className="text-indigo-700">Cellular network optimization and PWA features</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )
    }
  ];

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center space-x-3">
            <BookOpen className="w-8 h-8 text-blue-600" />
            <div>
              <h1 className="text-2xl font-bold text-gray-900">System Documentation</h1>
              <p className="text-gray-600 mt-1">
                Comprehensive documentation for the Boat Booking Service system
              </p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="px-6">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Sidebar Navigation */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow-sm border sticky top-8">
                <div className="p-4 border-b">
                  <h2 className="font-semibold text-gray-900">Documentation Sections</h2>
                </div>
                <nav className="p-2">
                  {sections.map((section) => {
                    const isExpanded = expandedSections.has(section.id);
                    const isActive = activeSection === section.id;
                    const Icon = section.icon;
                    
                    return (
                      <PermissionGate
                        key={section.id}
                        permissions={section.permissions}
                      >
                        <div className="mb-1">
                          <button
                            onClick={() => {
                              setActiveSection(section.id);
                              toggleSection(section.id);
                            }}
                            className={`w-full flex items-center justify-between p-3 rounded-lg text-left transition-colors ${
                              isActive 
                                ? 'bg-blue-50 text-blue-700 border border-blue-200' 
                                : 'hover:bg-gray-50'
                            }`}
                          >
                            <div className="flex items-center space-x-3">
                              <Icon className="w-5 h-5" />
                              <div>
                                <div className="font-medium text-sm">{section.title}</div>
                                <div className="text-xs text-gray-500 mt-1">
                                  {section.description}
                                </div>
                              </div>
                            </div>
                            {isExpanded ? (
                              <ChevronDown className="w-4 h-4" />
                            ) : (
                              <ChevronRight className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </PermissionGate>
                    );
                  })}
                </nav>
              </div>
            </div>

            {/* Main Content */}
            <div className="lg:col-span-3">
              <div className="bg-white rounded-lg shadow-sm border">
                <div className="p-6">
                  {sections
                    .filter(section => expandedSections.has(section.id))
                    .map((section) => {
                      const Icon = section.icon;
                      return (
                        <PermissionGate
                          key={section.id}
                          permissions={section.permissions}
                        >
                          <div className="mb-8">
                            <div className="flex items-center space-x-3 mb-6">
                              <Icon className="w-6 h-6 text-blue-600" />
                              <h2 className="text-2xl font-bold text-gray-900">{section.title}</h2>
                            </div>
                            <div className="max-w-none">
                              {section.content}
                            </div>
                          </div>
                        </PermissionGate>
                      );
                    })
                  }
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}