'use client';

import React from 'react';
import { useSession } from 'next-auth/react';

interface PermissionGateProps {
  permissions?: string[];
  roles?: string[];
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export function PermissionGate({ 
  permissions = [], 
  roles = [], 
  children, 
  fallback = null 
}: PermissionGateProps) {
  const { data: session, status } = useSession();

  // If loading, show nothing or a loading state
  if (status === 'loading') {
    return <div className="flex items-center justify-center p-4">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
    </div>;
  }

  // If not authenticated, show fallback or nothing
  if (!session) {
    return fallback || <div className="text-center p-4 text-gray-500">Access denied. Please sign in.</div>;
  }

  // For now, allow all authenticated users to access admin features
  // You can enhance this later with proper role/permission checking
  const user = session.user as any;
  
  // Basic role checking if roles are specified
  if (roles.length > 0 && user?.role && !roles.includes(user.role)) {
    return fallback || <div className="text-center p-4 text-gray-500">
      Insufficient permissions. Required role: {roles.join(' or ')}
    </div>;
  }

  // Basic permission checking if permissions are specified
  if (permissions.length > 0 && user?.permissions) {
    const hasPermission = permissions.some(permission => 
      user.permissions.includes(permission)
    );
    
    if (!hasPermission) {
      return fallback || <div className="text-center p-4 text-gray-500">
        Insufficient permissions. Required: {permissions.join(' or ')}
      </div>;
    }
  }

  // If no specific restrictions or user meets requirements, render children
  return <>{children}</>;
}

// Hook for checking permissions in components
export function usePermissions() {
  const { data: session } = useSession();
  
  const hasPermission = (permission: string): boolean => {
    const user = session?.user as any;
    return user?.permissions?.includes(permission) || false;
  };

  const hasRole = (role: string): boolean => {
    const user = session?.user as any;
    return user?.role === role || false;
  };

  const hasAnyRole = (roles: string[]): boolean => {
    const user = session?.user as any;
    return roles.includes(user?.role) || false;
  };

  return {
    hasPermission,
    hasRole,
    hasAnyRole,
    user: session?.user,
    isAuthenticated: !!session
  };
}