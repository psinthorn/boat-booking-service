import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { emailService } from '@/lib/services/emailService';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { token } = body;

    if (!token) {
      return NextResponse.json(
        { error: 'Verification token is required' },
        { status: 400 }
      );
    }

    // Find user with this verification token
    const userQuery = `
      SELECT id, email, name, verification_expires, email_verified
      FROM regular_users 
      WHERE verification_token = $1
    `;

    const result = await query(userQuery, [token]);

    if (result.rows.length === 0) {
      return NextResponse.json(
        { error: 'Invalid verification token' },
        { status: 400 }
      );
    }

    const user = result.rows[0];

    // Check if already verified
    if (user.email_verified) {
      return NextResponse.json({
        success: true,
        message: 'Email already verified',
        alreadyVerified: true
      });
    }

    // Check if token has expired
    const now = new Date();
    const expiresAt = new Date(user.verification_expires);

    if (now > expiresAt) {
      return NextResponse.json(
        { error: 'Verification token has expired. Please request a new verification email.' },
        { status: 400 }
      );
    }

    // Update user as verified and clear verification token
    const updateQuery = `
      UPDATE regular_users 
      SET email_verified = true, 
          verification_token = NULL, 
          verification_expires = NULL,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $1
      RETURNING id, email, name, email_verified
    `;

    const updateResult = await query(updateQuery, [user.id]);
    const verifiedUser = updateResult.rows[0];

    console.log('Email verified for user:', {
      id: verifiedUser.id,
      email: verifiedUser.email,
      name: verifiedUser.name
    });

    // Send welcome email after successful verification
    const welcomeEmailSent = await emailService.sendWelcomeEmail(verifiedUser.email, verifiedUser.name);
    console.log('Welcome email sent:', welcomeEmailSent);

    return NextResponse.json({
      success: true,
      message: 'Email verified successfully! You can now sign in.',
      user: {
        id: verifiedUser.id,
        email: verifiedUser.email,
        name: verifiedUser.name,
        emailVerified: verifiedUser.email_verified
      }
    });

  } catch (error) {
    console.error('Email verification error:', error);
    return NextResponse.json(
      { error: 'Internal server error during email verification' },
      { status: 500 }
    );
  }
}

// Handle GET requests for email verification via URL
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const token = searchParams.get('token');

    if (!token) {
      return NextResponse.json(
        { error: 'Verification token is required' },
        { status: 400 }
      );
    }

    // Find user with this verification token
    const userQuery = `
      SELECT id, email, name, verification_expires, email_verified
      FROM regular_users 
      WHERE verification_token = $1
    `;

    const result = await query(userQuery, [token]);

    if (result.rows.length === 0) {
      return NextResponse.json(
        { error: 'Invalid verification token' },
        { status: 400 }
      );
    }

    const user = result.rows[0];

    // Check if already verified
    if (user.email_verified) {
      return NextResponse.json({
        success: true,
        message: 'Email already verified',
        alreadyVerified: true,
        user: {
          email: user.email,
          name: user.name
        }
      });
    }

    // Check if token has expired
    const now = new Date();
    const expiresAt = new Date(user.verification_expires);

    if (now > expiresAt) {
      return NextResponse.json(
        { error: 'Verification token has expired' },
        { status: 400 }
      );
    }

    // Update user as verified
    const updateQuery = `
      UPDATE regular_users 
      SET email_verified = true, 
          verification_token = NULL, 
          verification_expires = NULL,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $1
      RETURNING id, email, name, email_verified
    `;

    const updateResult = await query(updateQuery, [user.id]);
    const verifiedUser = updateResult.rows[0];

    console.log('Email verified via GET for user:', {
      id: verifiedUser.id,
      email: verifiedUser.email
    });

    // Send welcome email after successful verification
    const welcomeEmailSent = await emailService.sendWelcomeEmail(verifiedUser.email, verifiedUser.name);
    console.log('Welcome email sent:', welcomeEmailSent);

    return NextResponse.json({
      success: true,
      message: 'Email verified successfully! You can now sign in.',
      user: {
        id: verifiedUser.id,
        email: verifiedUser.email,
        name: verifiedUser.name,
        emailVerified: verifiedUser.email_verified
      }
    });

  } catch (error) {
    console.error('Email verification error:', error);
    return NextResponse.json(
      { error: 'Internal server error during email verification' },
      { status: 500 }
    );
  }
}