import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { emailService } from '@/lib/services/emailService';
import crypto from 'crypto';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email } = body;

    if (!email) {
      return NextResponse.json(
        { error: 'Email is required' },
        { status: 400 }
      );
    }

    // Find user by email
    const userQuery = `
      SELECT id, email, name, email_verified, is_active
      FROM regular_users 
      WHERE email = $1
    `;

    const result = await query(userQuery, [email.toLowerCase()]);

    if (result.rows.length === 0) {
      return NextResponse.json(
        { error: 'No account found with this email address' },
        { status: 404 }
      );
    }

    const user = result.rows[0];

    // Check if user is already verified
    if (user.email_verified) {
      return NextResponse.json(
        { error: 'Email is already verified. You can sign in now.' },
        { status: 400 }
      );
    }

    // Check if user account is active
    if (!user.is_active) {
      return NextResponse.json(
        { error: 'Account is inactive. Please contact support.' },
        { status: 400 }
      );
    }

    // Generate new verification token
    const verificationToken = crypto.randomBytes(32).toString('hex');
    const verificationExpires = new Date();
    verificationExpires.setHours(verificationExpires.getHours() + 24); // 24 hours from now

    // Update user with new verification token
    const updateQuery = `
      UPDATE regular_users 
      SET verification_token = $1, 
          verification_expires = $2,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $3
      RETURNING id, email, name
    `;

    const updateResult = await query(updateQuery, [
      verificationToken,
      verificationExpires,
      user.id
    ]);

    const updatedUser = updateResult.rows[0];

    // Send new verification email
    const verificationUrl = `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/auth/verify-email?token=${verificationToken}`;
    const emailSent = await emailService.sendVerificationEmail({
      email: updatedUser.email,
      name: updatedUser.name,
      verificationToken,
      verificationUrl
    });

    console.log('Verification email resent:', {
      email: updatedUser.email,
      emailSent,
      tokenPreview: verificationToken.substring(0, 8) + '...'
    });

    return NextResponse.json({
      success: true,
      message: 'Verification email has been sent. Please check your inbox.',
      emailSent,
      // In development, include verification URL
      ...(process.env.NODE_ENV === 'development' && {
        verificationUrl
      })
    });

  } catch (error) {
    console.error('Resend verification error:', error);
    return NextResponse.json(
      { error: 'Internal server error while resending verification email' },
      { status: 500 }
    );
  }
}

// Handle unsupported methods
export async function GET() {
  return NextResponse.json(
    { error: 'Method not allowed' },
    { status: 405 }
  );
}