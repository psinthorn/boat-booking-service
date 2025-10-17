import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const { pathname } = req.nextUrl;

    // Admin routes protection
    if (pathname.startsWith('/admin')) {
      if (!token) {
        console.log('No token found, redirecting to signin');
        return NextResponse.redirect(
          new URL('/auth/signin?callbackUrl=' + encodeURIComponent(pathname), req.url)
        );
      }

      // Check if user has admin privileges
      const isAdmin = token.role === 'admin' || 
                     token.role === 'SUPER_ADMIN' || 
                     token.userType === 'admin';

      if (!isAdmin) {
        console.log('User is not admin:', { role: token.role, userType: token.userType });
        return NextResponse.redirect(
          new URL('/auth/signin?error=AccessDenied&message=Admin access required', req.url)
        );
      }
    }

    // B2B routes protection
    if (pathname.startsWith('/b2b')) {
      if (!token || token.userType !== 'b2b') {
        return NextResponse.redirect(
          new URL('/auth/signin?callbackUrl=' + encodeURIComponent(pathname), req.url)
        );
      }
    }

    // User dashboard protection
    if (pathname.startsWith('/user')) {
      if (!token) {
        return NextResponse.redirect(
          new URL('/auth/signin?callbackUrl=' + encodeURIComponent(pathname), req.url)
        );
      }
    }
    
    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const { pathname } = req.nextUrl;
        
        // Admin routes
        if (pathname.startsWith('/admin')) {
          return !!(token && (
            token.role === 'admin' || 
            token.role === 'SUPER_ADMIN' || 
            token.userType === 'admin'
          ));
        }
        
        // B2B routes
        if (pathname.startsWith('/b2b')) {
          return !!(token && token.userType === 'b2b');
        }
        
        // User routes
        if (pathname.startsWith('/user')) {
          return !!token;
        }
        
        // Allow other routes
        return true;
      },
    },
  }
);

export const config = {
  matcher: [
    '/admin/:path*', 
    '/user/:path*', 
    '/b2b/:path*',
    // Exclude API routes and static files
    '/((?!api|_next/static|_next/image|favicon.ico).*)'
  ]
};