'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';

interface AdminAuthWrapperProps {
  children: React.ReactNode;
  requiredRole?: string;
}

export default function AdminAuthWrapper({ 
  children, 
  requiredRole = 'admin' 
}: AdminAuthWrapperProps) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    if (status === 'loading') return; // Still loading

    if (status === 'unauthenticated') {
      // Not logged in, redirect to signin
      router.push('/auth/signin?callbackUrl=' + encodeURIComponent(window.location.pathname));
      return;
    }

    if (session?.user) {
      // Check if user has required role
      const userRole = session.user.role;
      const userType = session.user.userType;
      
      const hasAccess = userRole === 'admin' || 
                       userRole === 'SUPER_ADMIN' || 
                       userType === 'admin' ||
                       userRole === requiredRole;

      if (hasAccess) {
        setIsAuthorized(true);
      } else {
        // User doesn't have required permissions
        router.push('/auth/signin?error=AccessDenied&message=Admin access required');
      }
    }
  }, [session, status, router, requiredRole]);

  // Show loading while checking authentication
  if (status === 'loading' || !isAuthorized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-gray-600">Verifying access...</p>
        </div>
      </div>
    );
  }

  // User is authenticated and authorized
  return <>{children}</>;
}