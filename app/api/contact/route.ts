import { NextRequest, NextResponse } from 'next/server';
import { ContactService } from '@/lib/services/contactService';
import { emailService } from '@/lib/services/emailService';
import { 
  validateContactSubmission, 
  ContactSubmissionSchema,
  ContactSubmissionResponse,
  ContactEmailData 
} from '@/lib/types/contact';

export async function POST(request: NextRequest) {
  try {
    // Parse request body
    const body = await request.json();
    console.log('Contact form submission received:', body);

    // Validate input data using Zod schema
    let validatedData;
    try {
      validatedData = validateContactSubmission(body);
    } catch (error: any) {
      console.error('Validation error:', error);
      console.error('Error details:', JSON.stringify(error, null, 2));
      
      // Extract Zod validation errors
      const validationErrors = error.errors?.map((err: any) => ({
        field: err.path.join('.'),
        message: err.message
      })) || [];

      return NextResponse.json({
        success: false,
        message: 'Please check your form data and try again',
        error: 'Validation failed',
        details: validationErrors
      } as ContactSubmissionResponse, { status: 400 });
    }

    // Check for duplicate submissions (same email + message in last 5 minutes)
    const existingSubmissions = await ContactService.getSubmissions({
      search: validatedData.email,
      limit: 5
    });

    const recentDuplicate = existingSubmissions.submissions.find(submission => {
      const submissionTime = new Date(submission.createdAt || '').getTime();
      const fiveMinutesAgo = Date.now() - (5 * 60 * 1000);
      
      return (
        submission.email === validatedData.email &&
        submission.message === validatedData.message &&
        submissionTime > fiveMinutesAgo
      );
    });

    if (recentDuplicate) {
      return NextResponse.json({
        success: false,
        message: 'You recently submitted the same message. Please wait a few minutes before submitting again.',
        error: 'Duplicate submission detected'
      } as ContactSubmissionResponse, { status: 429 });
    }

    // Create contact submission in database
    const submissionId = await ContactService.createSubmission(validatedData);

    // Prepare email data
    const emailData: ContactEmailData = {
      customerName: `${validatedData.firstName} ${validatedData.lastName}`,
      customerEmail: validatedData.email,
      phone: validatedData.phone,
      tourInterest: validatedData.tourInterest,
      preferredDate: validatedData.preferredDate,
      groupSize: validatedData.groupSize,
      message: validatedData.message,
      contactPreference: validatedData.contactPreference,
      submissionId,
      submittedAt: new Date().toISOString()
    };

    // Send emails (don't wait for completion to avoid timeout)
    emailService.sendContactFormEmails(emailData).catch(error => {
      console.error('Email sending failed:', error);
      // Log the error but don't fail the request
      // You might want to implement a retry mechanism or notification system here
    });

    // Return success response
    return NextResponse.json({
      success: true,
      message: 'Thank you for your message! We\'ll get back to you within 2 hours during business hours.',
      submissionId
    } as ContactSubmissionResponse, { status: 201 });

  } catch (error) {
    console.error('Contact form submission error:', error);
    
    return NextResponse.json({
      success: false,
      message: 'We apologize, but there was an error processing your message. Please try again or contact us directly.',
      error: 'Internal server error'
    } as ContactSubmissionResponse, { status: 500 });
  }
}

// Handle GET requests to fetch submission statistics (admin only)
export async function GET(request: NextRequest) {
  try {
    // TODO: Add authentication check for admin users
    // const session = await getServerSession(authOptions);
    // if (!session?.user?.role || !['admin', 'manager'].includes(session.user.role)) {
    //   return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    // }

    const stats = await ContactService.getSubmissionStats();
    
    return NextResponse.json({
      success: true,
      data: stats
    }, { status: 200 });

  } catch (error) {
    console.error('Error fetching contact statistics:', error);
    
    return NextResponse.json({
      success: false,
      message: 'Failed to fetch statistics',
      error: 'Internal server error'
    }, { status: 500 });
  }
}

// Handle OPTIONS for CORS
export async function OPTIONS(request: NextRequest) {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}