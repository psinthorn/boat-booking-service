'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle, XCircle, Mail, Loader } from 'lucide-react';

export default function VerifyEmailPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  
  const [verificationStatus, setVerificationStatus] = useState<'loading' | 'success' | 'error' | 'already-verified'>('loading');
  const [message, setMessage] = useState('');
  const [userEmail, setUserEmail] = useState('');

  useEffect(() => {
    if (!token) {
      setVerificationStatus('error');
      setMessage('Invalid verification link. No token provided.');
      return;
    }

    verifyEmail(token);
  }, [token]);

  const verifyEmail = async (verificationToken: string) => {
    try {
      const response = await fetch(`/api/auth/verify-email?token=${verificationToken}`, {
        method: 'GET',
      });

      const data = await response.json();

      if (response.ok) {
        if (data.alreadyVerified) {
          setVerificationStatus('already-verified');
          setMessage('Your email is already verified.');
        } else {
          setVerificationStatus('success');
          setMessage(data.message);
        }
        
        if (data.user?.email) {
          setUserEmail(data.user.email);
        }
      } else {
        setVerificationStatus('error');
        setMessage(data.error || 'Email verification failed.');
      }
    } catch (error) {
      console.error('Verification error:', error);
      setVerificationStatus('error');
      setMessage('Network error during verification. Please try again.');
    }
  };

  const handleSignIn = () => {
    router.push('/auth/signin');
  };

  const handleResendVerification = async () => {
    try {
      const email = prompt('Please enter your email address to resend verification:');
      if (!email) return;

      const response = await fetch('/api/auth/resend-verification', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (response.ok) {
        alert('Verification email sent! Please check your inbox.');
      } else {
        alert(data.error || 'Failed to resend verification email');
      }
    } catch (error) {
      console.error('Resend verification error:', error);
      alert('Network error. Please try again.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 px-4">
      <div className="max-w-md w-full space-y-8">
        <div className="bg-white p-8 rounded-xl shadow-lg text-center">
          
          {/* Loading State */}
          {verificationStatus === 'loading' && (
            <>
              <div className="w-16 h-16 mx-auto mb-4 bg-blue-100 rounded-full flex items-center justify-center">
                <Loader className="w-8 h-8 text-blue-600 animate-spin" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Verifying Email</h2>
              <p className="text-gray-600">Please wait while we verify your email address...</p>
            </>
          )}

          {/* Success State */}
          {verificationStatus === 'success' && (
            <>
              <div className="w-16 h-16 mx-auto mb-4 bg-green-100 rounded-full flex items-center justify-center">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Email Verified!</h2>
              <p className="text-gray-600 mb-6">{message}</p>
              {userEmail && (
                <p className="text-sm text-gray-500 mb-6">
                  Account: {userEmail}
                </p>
              )}
              <button
                onClick={handleSignIn}
                className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors mb-4"
              >
                Sign In Now
              </button>
              <Link 
                href="/"
                className="inline-block text-sm text-blue-600 hover:text-blue-700"
              >
                Return to Home
              </Link>
            </>
          )}

          {/* Already Verified State */}
          {verificationStatus === 'already-verified' && (
            <>
              <div className="w-16 h-16 mx-auto mb-4 bg-yellow-100 rounded-full flex items-center justify-center">
                <CheckCircle className="w-8 h-8 text-yellow-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Already Verified</h2>
              <p className="text-gray-600 mb-6">{message}</p>
              {userEmail && (
                <p className="text-sm text-gray-500 mb-6">
                  Account: {userEmail}
                </p>
              )}
              <button
                onClick={handleSignIn}
                className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors mb-4"
              >
                Sign In
              </button>
              <Link 
                href="/"
                className="inline-block text-sm text-blue-600 hover:text-blue-700"
              >
                Return to Home
              </Link>
            </>
          )}

          {/* Error State */}
          {verificationStatus === 'error' && (
            <>
              <div className="w-16 h-16 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center">
                <XCircle className="w-8 h-8 text-red-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Verification Failed</h2>
              <p className="text-gray-600 mb-6">{message}</p>
              
              {message.includes('expired') && (
                <button
                  onClick={handleResendVerification}
                  className="w-full px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors mb-4"
                >
                  Send New Verification Email
                </button>
              )}
              
              <div className="space-y-2">
                <Link
                  href="/auth/signin"
                  className="block w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Go to Sign In
                </Link>
                <Link
                  href="/auth/signup"
                  className="block w-full px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                >
                  Create New Account
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}