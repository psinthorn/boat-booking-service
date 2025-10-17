'use client';

import React from 'react';
import { useSession } from 'next-auth/react';
import { useMemo } from 'react';
import { 
  Permission, 
  hasPermission, 
  hasAnyPermission, 
  hasAllPermissions,
  getRolePermissions,
  canAccessSection,
  getAccessibleNavigation,
  Role 
} from '@/lib/rbac';

export interface UseRBACReturn {
  // Session data
  user: any;
  role: string | null;
  userType: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  
  // Permission checks
  hasPermission: (permission: Permission) => boolean;
  hasAnyPermission: (permissions: Permission[]) => boolean;
  hasAllPermissions: (permissions: Permission[]) => boolean;
  canAccessSection: (section: string) => boolean;
  
  // Role information
  getUserPermissions: () => Permission[];
  getAccessibleNavigation: () => any[];
  
  // Role checks
  isSuperAdmin: boolean;
  isAdmin: boolean;
  isManager: boolean;
  isStaff: boolean;
  isViewer: boolean;
}

export function useRBAC(): UseRBACReturn {
  const { data: session, status } = useSession();
  
  const user = session?.user;
  const role = user?.role || null;
  const userType = user?.userType || null;
  const isAuthenticated = !!session;
  const isLoading = status === 'loading';

  // Memoized permission functions to avoid recreating on every render
  const rbacFunctions = useMemo(() => {
    if (!role) {
      return {
        hasPermission: () => false,
        hasAnyPermission: () => false,
        hasAllPermissions: () => false,
        canAccessSection: () => false,
        getUserPermissions: () => [],
        getAccessibleNavigation: () => [],
      };
    }

    return {
      hasPermission: (permission: Permission) => hasPermission(role, permission),
      hasAnyPermission: (permissions: Permission[]) => hasAnyPermission(role, permissions),
      hasAllPermissions: (permissions: Permission[]) => hasAllPermissions(role, permissions),
      canAccessSection: (section: string) => canAccessSection(role, section),
      getUserPermissions: () => getRolePermissions(role),
      getAccessibleNavigation: () => getAccessibleNavigation(role),
    };
  }, [role]);

  // Role-based boolean flags
  const roleFlags = useMemo(() => ({
    isSuperAdmin: role === Role.SUPER_ADMIN,
    isAdmin: role === Role.ADMIN || role === 'admin', // Support both formats
    isManager: role === Role.MANAGER,
    isStaff: role === Role.STAFF,
    isViewer: role === Role.VIEWER,
  }), [role]);

  return {
    // Session data
    user,
    role,
    userType,
    isAuthenticated,
    isLoading,
    
    // Permission functions
    ...rbacFunctions,
    
    // Role flags
    ...roleFlags,
  };
}

// Helper hook for specific permission checks
export function usePermission(permission: Permission): boolean {
  const { hasPermission } = useRBAC();
  return hasPermission(permission);
}

// Helper hook for section access
export function useSectionAccess(section: string): boolean {
  const { canAccessSection } = useRBAC();
  return canAccessSection(section);
}

// Higher-order component for permission-based rendering
export function withPermission<T extends {}>(
  Component: React.ComponentType<T>,
  requiredPermission: Permission,
  Fallback: React.ComponentType<T> | null = null
) {
  return function PermissionWrappedComponent(props: T) {
    const hasAccess = usePermission(requiredPermission);
    
    if (!hasAccess) {
      return Fallback ? React.createElement(Fallback, props) : null;
    }
    
    return React.createElement(Component, props);
  };
}

// Component for conditional rendering based on permissions
interface PermissionGateProps {
  permission?: Permission;
  permissions?: Permission[];
  requireAll?: boolean;
  role?: Role | string;
  fallback?: React.ReactNode;
  children: React.ReactNode;
}

export function PermissionGate({
  permission,
  permissions,
  requireAll = false,
  role,
  fallback = null,
  children
}: PermissionGateProps) {
  const rbac = useRBAC();
  
  // Check role-based access
  if (role && rbac.role !== role) {
    return React.createElement(React.Fragment, {}, fallback);
  }
  
  // Check single permission
  if (permission && !rbac.hasPermission(permission)) {
    return React.createElement(React.Fragment, {}, fallback);
  }
  
  // Check multiple permissions
  if (permissions) {
    const hasAccess = requireAll 
      ? rbac.hasAllPermissions(permissions)
      : rbac.hasAnyPermission(permissions);
      
    if (!hasAccess) {
      return React.createElement(React.Fragment, {}, fallback);
    }
  }
  
  return React.createElement(React.Fragment, {}, children);
}

export default useRBAC;