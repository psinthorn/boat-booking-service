import { NextRequest, NextResponse } from 'next/server';
import { ContactService } from '@/lib/services/contactService';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

// GET /api/admin/contact-submissions - Fetch submissions with filters
export async function GET(request: NextRequest) {
  try {
    // Check authentication and admin permissions
    const session = await getServerSession(authOptions);
    if (!session?.user?.role || !['admin', 'manager'].includes(session.user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    
    const options = {
      page: parseInt(searchParams.get('page') || '1'),
      limit: parseInt(searchParams.get('limit') || '20'),
      status: searchParams.get('status') as 'new' | 'responded' | 'closed' | undefined,
      tourInterest: searchParams.get('tourInterest') || undefined,
      search: searchParams.get('search') || undefined,
    };

    const result = await ContactService.getSubmissions(options);
    
    return NextResponse.json({
      success: true,
      data: result
    }, { status: 200 });

  } catch (error) {
    console.error('Error fetching contact submissions:', error);
    
    return NextResponse.json({
      success: false,
      message: 'Failed to fetch contact submissions',
      error: 'Internal server error'
    }, { status: 500 });
  }
}