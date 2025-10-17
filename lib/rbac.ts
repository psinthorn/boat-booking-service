// RBAC (Role-Based Access Control) System
// Defines roles, permissions, and access control logic

export enum Role {
  SUPER_ADMIN = 'SUPER_ADMIN',
  ADMIN = 'ADMIN',
  MANAGER = 'MANAGER',
  STAFF = 'STAFF',
  VIEWER = 'VIEWER'
}

export enum Permission {
  // Dashboard permissions
  VIEW_DASHBOARD = 'view_dashboard',
  VIEW_ANALYTICS = 'view_analytics',
  
  // Booking permissions
  VIEW_BOOKINGS = 'view_bookings',
  CREATE_BOOKING = 'create_booking',
  UPDATE_BOOKING = 'update_booking',
  DELETE_BOOKING = 'delete_booking',
  CANCEL_BOOKING = 'cancel_booking',
  REFUND_BOOKING = 'refund_booking',
  
  // Customer permissions
  VIEW_CUSTOMERS = 'view_customers',
  CREATE_CUSTOMER = 'create_customer',
  UPDATE_CUSTOMER = 'update_customer',
  DELETE_CUSTOMER = 'delete_customer',
  EXPORT_CUSTOMERS = 'export_customers',
  
  // Tour permissions
  VIEW_TOURS = 'view_tours',
  CREATE_TOUR = 'create_tour',
  UPDATE_TOUR = 'update_tour',
  DELETE_TOUR = 'delete_tour',
  PUBLISH_TOUR = 'publish_tour',
  
  // Boat permissions
  VIEW_BOATS = 'view_boats',
  CREATE_BOAT = 'create_boat',
  UPDATE_BOAT = 'update_boat',
  DELETE_BOAT = 'delete_boat',
  MAINTAIN_BOAT = 'maintain_boat',
  
  // Payment permissions
  VIEW_PAYMENTS = 'view_payments',
  PROCESS_REFUND = 'process_refund',
  VIEW_FINANCIAL_REPORTS = 'view_financial_reports',
  
  // Review permissions
  VIEW_REVIEWS = 'view_reviews',
  MODERATE_REVIEWS = 'moderate_reviews',
  DELETE_REVIEW = 'delete_review',
  RESPOND_TO_REVIEW = 'respond_to_review',
  
  // Contact permissions
  VIEW_CONTACTS = 'view_contacts',
  MANAGE_CONTACTS = 'manage_contacts',
  RESPOND_TO_CONTACT = 'respond_to_contact',
  DELETE_CONTACT = 'delete_contact',
  
  // Settings permissions
  VIEW_SETTINGS = 'view_settings',
  UPDATE_SETTINGS = 'update_settings',
  MANAGE_USERS = 'manage_users',
  MANAGE_ROLES = 'manage_roles',
  SYSTEM_CONFIG = 'system_config',
  
  // Advanced permissions
  VIEW_LOGS = 'view_logs',
  BACKUP_SYSTEM = 'backup_system',
  IMPORT_DATA = 'import_data',
  EXPORT_DATA = 'export_data'
}

// Role-to-Permission mapping
export const rolePermissions: Record<Role, Permission[]> = {
  [Role.SUPER_ADMIN]: [
    // All permissions
    ...Object.values(Permission)
  ],
  
  [Role.ADMIN]: [
    // Dashboard & Analytics
    Permission.VIEW_DASHBOARD,
    Permission.VIEW_ANALYTICS,
    
    // Bookings - Full access
    Permission.VIEW_BOOKINGS,
    Permission.CREATE_BOOKING,
    Permission.UPDATE_BOOKING,
    Permission.DELETE_BOOKING,
    Permission.CANCEL_BOOKING,
    Permission.REFUND_BOOKING,
    
    // Customers - Full access
    Permission.VIEW_CUSTOMERS,
    Permission.CREATE_CUSTOMER,
    Permission.UPDATE_CUSTOMER,
    Permission.DELETE_CUSTOMER,
    Permission.EXPORT_CUSTOMERS,
    
    // Tours - Full access
    Permission.VIEW_TOURS,
    Permission.CREATE_TOUR,
    Permission.UPDATE_TOUR,
    Permission.DELETE_TOUR,
    Permission.PUBLISH_TOUR,
    
    // Boats - Full access
    Permission.VIEW_BOATS,
    Permission.CREATE_BOAT,
    Permission.UPDATE_BOAT,
    Permission.DELETE_BOAT,
    Permission.MAINTAIN_BOAT,
    
    // Payments
    Permission.VIEW_PAYMENTS,
    Permission.PROCESS_REFUND,
    Permission.VIEW_FINANCIAL_REPORTS,
    
    // Reviews
    Permission.VIEW_REVIEWS,
    Permission.MODERATE_REVIEWS,
    Permission.DELETE_REVIEW,
    Permission.RESPOND_TO_REVIEW,
    
    // Contacts
    Permission.VIEW_CONTACTS,
    Permission.MANAGE_CONTACTS,
    Permission.RESPOND_TO_CONTACT,
    Permission.DELETE_CONTACT,
    
    // Settings (limited)
    Permission.VIEW_SETTINGS,
    Permission.UPDATE_SETTINGS,
    
    // Data management
    Permission.EXPORT_DATA,
    Permission.IMPORT_DATA
  ],
  
  [Role.MANAGER]: [
    // Dashboard
    Permission.VIEW_DASHBOARD,
    Permission.VIEW_ANALYTICS,
    
    // Bookings - Limited
    Permission.VIEW_BOOKINGS,
    Permission.CREATE_BOOKING,
    Permission.UPDATE_BOOKING,
    Permission.CANCEL_BOOKING,
    
    // Customers
    Permission.VIEW_CUSTOMERS,
    Permission.CREATE_CUSTOMER,
    Permission.UPDATE_CUSTOMER,
    Permission.EXPORT_CUSTOMERS,
    
    // Tours
    Permission.VIEW_TOURS,
    Permission.CREATE_TOUR,
    Permission.UPDATE_TOUR,
    Permission.PUBLISH_TOUR,
    
    // Boats - View and maintain only
    Permission.VIEW_BOATS,
    Permission.UPDATE_BOAT,
    Permission.MAINTAIN_BOAT,
    
    // Payments - View only
    Permission.VIEW_PAYMENTS,
    Permission.VIEW_FINANCIAL_REPORTS,
    
    // Reviews
    Permission.VIEW_REVIEWS,
    Permission.MODERATE_REVIEWS,
    Permission.RESPOND_TO_REVIEW,
    
    // Contacts
    Permission.VIEW_CONTACTS,
    Permission.MANAGE_CONTACTS,
    Permission.RESPOND_TO_CONTACT,
    
    // Export data
    Permission.EXPORT_DATA
  ],
  
  [Role.STAFF]: [
    // Dashboard
    Permission.VIEW_DASHBOARD,
    
    // Bookings - Basic operations
    Permission.VIEW_BOOKINGS,
    Permission.CREATE_BOOKING,
    Permission.UPDATE_BOOKING,
    
    // Customers - Basic operations
    Permission.VIEW_CUSTOMERS,
    Permission.CREATE_CUSTOMER,
    Permission.UPDATE_CUSTOMER,
    
    // Tours - View only
    Permission.VIEW_TOURS,
    
    // Boats - View and maintain
    Permission.VIEW_BOATS,
    Permission.MAINTAIN_BOAT,
    
    // Reviews - View and respond
    Permission.VIEW_REVIEWS,
    Permission.RESPOND_TO_REVIEW
  ],
  
  [Role.VIEWER]: [
    // Dashboard - View only
    Permission.VIEW_DASHBOARD,
    
    // Basic view permissions
    Permission.VIEW_BOOKINGS,
    Permission.VIEW_CUSTOMERS,
    Permission.VIEW_TOURS,
    Permission.VIEW_BOATS,
    Permission.VIEW_PAYMENTS,
    Permission.VIEW_REVIEWS
  ]
};

// Helper functions for permission checking
export function hasPermission(userRole: string, permission: Permission): boolean {
  const role = userRole.toUpperCase() as Role;
  if (!rolePermissions[role]) {
    return false;
  }
  return rolePermissions[role].includes(permission);
}

export function hasAnyPermission(userRole: string, permissions: Permission[]): boolean {
  return permissions.some(permission => hasPermission(userRole, permission));
}

export function hasAllPermissions(userRole: string, permissions: Permission[]): boolean {
  return permissions.every(permission => hasPermission(userRole, permission));
}

export function getRolePermissions(userRole: string): Permission[] {
  const role = userRole.toUpperCase() as Role;
  return rolePermissions[role] || [];
}

export function canAccessSection(userRole: string, section: string): boolean {
  switch (section.toLowerCase()) {
    case 'dashboard':
      return hasPermission(userRole, Permission.VIEW_DASHBOARD);
    case 'bookings':
      return hasPermission(userRole, Permission.VIEW_BOOKINGS);
    case 'customers':
      return hasPermission(userRole, Permission.VIEW_CUSTOMERS);
    case 'tours':
      return hasPermission(userRole, Permission.VIEW_TOURS);
    case 'boats':
      return hasPermission(userRole, Permission.VIEW_BOATS);
    case 'analytics':
      return hasPermission(userRole, Permission.VIEW_ANALYTICS);
    case 'reviews':
      return hasPermission(userRole, Permission.VIEW_REVIEWS);
    case 'payments':
      return hasPermission(userRole, Permission.VIEW_PAYMENTS);
    case 'settings':
      return hasPermission(userRole, Permission.VIEW_SETTINGS);
    case 'documentation':
      return hasPermission(userRole, Permission.VIEW_DASHBOARD);
    default:
      return false;
  }
}

// Navigation filtering based on permissions
export function getAccessibleNavigation(userRole: string) {
  const navigation = [
    { 
      name: 'Dashboard', 
      href: '/admin', 
      permission: Permission.VIEW_DASHBOARD,
      section: 'dashboard'
    },
    { 
      name: 'Bookings', 
      href: '/admin/bookings', 
      permission: Permission.VIEW_BOOKINGS,
      section: 'bookings'
    },
    { 
      name: 'Customers', 
      href: '/admin/customers', 
      permission: Permission.VIEW_CUSTOMERS,
      section: 'customers'
    },
    { 
      name: 'Tours & Schedules', 
      href: '/admin/tours', 
      permission: Permission.VIEW_TOURS,
      section: 'tours'
    },
    { 
      name: 'Boats', 
      href: '/admin/boats', 
      permission: Permission.VIEW_BOATS,
      section: 'boats'
    },
    { 
      name: 'Analytics', 
      href: '/admin/analytics', 
      permission: Permission.VIEW_ANALYTICS,
      section: 'analytics'
    },
    { 
      name: 'Reviews', 
      href: '/admin/reviews', 
      permission: Permission.VIEW_REVIEWS,
      section: 'reviews'
    },
    { 
      name: 'Payments', 
      href: '/admin/payments', 
      permission: Permission.VIEW_PAYMENTS,
      section: 'payments'
    },
    { 
      name: 'Contact Management', 
      href: '/admin/contact-management', 
      permission: Permission.MANAGE_CONTACTS,
      section: 'communication'
    },
    { 
      name: 'Weather Dashboard', 
      href: '/admin/weather', 
      permission: Permission.VIEW_DASHBOARD,
      section: 'operations'
    },
    { 
      name: 'Settings', 
      href: '/admin/settings', 
      permission: Permission.VIEW_SETTINGS,
      section: 'settings'
    },
    { 
      name: 'Documentation', 
      href: '/admin/documentation', 
      permission: Permission.VIEW_DASHBOARD,
      section: 'documentation'
    }
  ];

  return navigation.filter(item => hasPermission(userRole, item.permission));
}

export default {
  Role,
  Permission,
  rolePermissions,
  hasPermission,
  hasAnyPermission,
  hasAllPermissions,
  getRolePermissions,
  canAccessSection,
  getAccessibleNavigation
};