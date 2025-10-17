import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { redirect } from 'next/navigation';

export async function requireAdminAuth() {
  const session = await getServerSession(authOptions);
  
  if (!session) {
    redirect('/auth/signin?callbackUrl=/admin');
  }
  
  const isAdmin = session.user?.role === 'admin' || 
                  session.user?.role === 'SUPER_ADMIN' || 
                  session.user?.userType === 'admin';
  
  if (!isAdmin) {
    redirect('/auth/signin?error=AccessDenied&message=Admin access required');
  }
  
  return session;
}

export async function requireAuth() {
  const session = await getServerSession(authOptions);
  
  if (!session) {
    redirect('/auth/signin');
  }
  
  return session;
}