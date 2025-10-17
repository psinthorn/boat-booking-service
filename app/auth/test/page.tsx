'use client';

import { useSession } from 'next-auth/react';
import { signOut } from 'next-auth/react';
import { User, Shield, LogOut } from 'lucide-react';

export default function AuthTestPage() {
  const { data: session, status } = useSession();

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  if (status === 'unauthenticated') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">Not authenticated</p>
          <a href="/auth/signin" className="text-blue-600 hover:underline">
            Go to Sign In
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-md p-8">
        <div className="flex items-center mb-6">
          <Shield className="h-8 w-8 text-green-600 mr-3" />
          <h1 className="text-2xl font-bold text-gray-900">Authentication Test</h1>
        </div>

        <div className="space-y-6">
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <h2 className="text-lg font-semibold text-green-800 mb-2">✅ Authentication Successful!</h2>
            <p className="text-green-700">You are successfully authenticated and can access admin routes.</p>
          </div>

          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
              <User className="h-5 w-5 mr-2" />
              Session Information
            </h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="font-medium">Name:</span>
                <span>{session?.user?.name || 'N/A'}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium">Email:</span>
                <span>{session?.user?.email || 'N/A'}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium">User Type:</span>
                <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded">
                  {session?.user?.userType || 'N/A'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium">Role:</span>
                <span className="bg-green-100 text-green-800 px-2 py-1 rounded">
                  {session?.user?.role || 'N/A'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium">User ID:</span>
                <span>{session?.user?.id || 'N/A'}</span>
              </div>
            </div>
          </div>

          <div className="flex space-x-4">
            <a
              href="/admin"
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition duration-200"
            >
              Go to Admin Dashboard
            </a>
            <button
              onClick={() => signOut({ callbackUrl: '/auth/signin' })}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition duration-200 flex items-center"
            >
              <LogOut className="h-4 w-4 mr-2" />
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}