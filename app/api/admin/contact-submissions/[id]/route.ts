import { NextRequest, NextResponse } from 'next/server';
import { ContactService } from '@/lib/services/contactService';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

// GET /api/admin/contact-submissions/[id] - Get single submission
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Check authentication and admin permissions
    const session = await getServerSession(authOptions);
    if (!session?.user?.role || !['admin', 'manager'].includes(session.user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const id = parseInt(params.id);
    if (isNaN(id)) {
      return NextResponse.json({ error: 'Invalid submission ID' }, { status: 400 });
    }

    const submission = await ContactService.getSubmissionById(id);
    
    if (!submission) {
      return NextResponse.json({ error: 'Submission not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      data: submission
    }, { status: 200 });

  } catch (error) {
    console.error('Error fetching contact submission:', error);
    
    return NextResponse.json({
      success: false,
      message: 'Failed to fetch contact submission',
      error: 'Internal server error'
    }, { status: 500 });
  }
}

// PATCH /api/admin/contact-submissions/[id] - Update submission status/notes
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Check authentication and admin permissions
    const session = await getServerSession(authOptions);
    if (!session?.user?.role || !['admin', 'manager'].includes(session.user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const id = parseInt(params.id);
    if (isNaN(id)) {
      return NextResponse.json({ error: 'Invalid submission ID' }, { status: 400 });
    }

    const body = await request.json();
    const { status, adminNotes } = body;

    // Validate status
    if (status && !['new', 'responded', 'closed'].includes(status)) {
      return NextResponse.json({ error: 'Invalid status value' }, { status: 400 });
    }

    const updates: any = {};
    
    if (status) {
      updates.status = status;
    }
    
    if (adminNotes !== undefined) {
      updates.adminNotes = adminNotes;
    }

    // Add user info for response tracking
    if (status === 'responded') {
      updates.respondedBy = session.user.id;
    }

    const success = await ContactService.updateSubmission(id, updates);
    
    if (!success) {
      return NextResponse.json({ error: 'Submission not found or no changes made' }, { status: 404 });
    }

    // Get updated submission
    const updatedSubmission = await ContactService.getSubmissionById(id);

    return NextResponse.json({
      success: true,
      message: 'Submission updated successfully',
      data: updatedSubmission
    }, { status: 200 });

  } catch (error) {
    console.error('Error updating contact submission:', error);
    
    return NextResponse.json({
      success: false,
      message: 'Failed to update contact submission',
      error: 'Internal server error'
    }, { status: 500 });
  }
}

// DELETE /api/admin/contact-submissions/[id] - Delete submission (admin only)
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Check authentication and admin permissions (only admin can delete)
    const session = await getServerSession(authOptions);
    if (!session?.user?.role || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized - Admin access required' }, { status: 403 });
    }

    const id = parseInt(params.id);
    if (isNaN(id)) {
      return NextResponse.json({ error: 'Invalid submission ID' }, { status: 400 });
    }

    const success = await ContactService.deleteSubmission(id);
    
    if (!success) {
      return NextResponse.json({ error: 'Submission not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: 'Submission deleted successfully'
    }, { status: 200 });

  } catch (error) {
    console.error('Error deleting contact submission:', error);
    
    return NextResponse.json({
      success: false,
      message: 'Failed to delete contact submission',
      error: 'Internal server error'
    }, { status: 500 });
  }
}