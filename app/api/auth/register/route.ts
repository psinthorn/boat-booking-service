import { NextRequest, NextResponse } from 'next/server';
import { hash } from 'bcryptjs';
import { query } from '@/lib/db';
import crypto from 'crypto';
import { emailService } from '@/lib/services/emailService';

interface RegisterRequest {
  email: string;
  password: string;
  name: string;
  phone?: string;
  dateOfBirth?: string;
  nationality?: string;
}

export async function POST(request: NextRequest) {
  try {
    const body: RegisterRequest = await request.json();
    
    // Validate required fields
    if (!body.email || !body.password || !body.name) {
      return NextResponse.json(
        { error: 'Email, password, and name are required' },
        { status: 400 }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(body.email)) {
      return NextResponse.json(
        { error: 'Invalid email format' },
        { status: 400 }
      );
    }

    // Validate password strength
    if (body.password.length < 6) {
      return NextResponse.json(
        { error: 'Password must be at least 6 characters long' },
        { status: 400 }
      );
    }

    // Check if user already exists in any user table
    const existingUserQueries = [
      'SELECT email FROM admin_users WHERE email = $1',
      'SELECT email FROM b2b_users WHERE email = $1',
      'SELECT email FROM regular_users WHERE email = $1'
    ];

    for (const queryText of existingUserQueries) {
      const result = await query(queryText, [body.email.toLowerCase()]);
      if (result.rows.length > 0) {
        return NextResponse.json(
          { error: 'User with this email already exists' },
          { status: 409 }
        );
      }
    }

    // Hash the password
    const passwordHash = await hash(body.password, 12);

    // Generate email verification token
    const verificationToken = crypto.randomBytes(32).toString('hex');
    const verificationExpires = new Date();
    verificationExpires.setHours(verificationExpires.getHours() + 24); // 24 hours from now

    // Insert new user into regular_users table
    const insertQuery = `
      INSERT INTO regular_users 
      (email, password_hash, name, phone, date_of_birth, nationality, verification_token, verification_expires, email_verified, is_active)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING id, email, name, created_at
    `;

    const values = [
      body.email.toLowerCase(),
      passwordHash,
      body.name,
      body.phone || null,
      body.dateOfBirth || null,
      body.nationality || null,
      verificationToken,
      verificationExpires,
      false, // email_verified starts as false
      true   // is_active starts as true
    ];

    const result = await query(insertQuery, values);
    const newUser = result.rows[0];

    console.log('New user registered:', {
      id: newUser.id,
      email: newUser.email,
      name: newUser.name,
      verificationToken: verificationToken.substring(0, 8) + '...' // Log partial token for debugging
    });

    // Send verification email
    const verificationUrl = `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/auth/verify-email?token=${verificationToken}`;
    const emailSent = await emailService.sendVerificationEmail({
      email: newUser.email,
      name: newUser.name,
      verificationToken,
      verificationUrl
    });

    console.log('Verification email sent:', emailSent);

    return NextResponse.json({
      success: true,
      message: 'Registration successful! Please check your email to verify your account.',
      user: {
        id: newUser.id,
        email: newUser.email,
        name: newUser.name,
        emailVerified: false
      },
      // In development, return the token for testing
      ...(process.env.NODE_ENV === 'development' && {
        verificationToken,
        verificationUrl: `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/auth/verify-email?token=${verificationToken}`
      })
    }, { status: 201 });

  } catch (error) {
    console.error('Registration error:', error);
    
    // Handle specific database errors
    if (error instanceof Error) {
      if (error.message.includes('unique constraint')) {
        return NextResponse.json(
          { error: 'User with this email already exists' },
          { status: 409 }
        );
      }
    }

    return NextResponse.json(
      { error: 'Internal server error during registration' },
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

export async function PUT() {
  return NextResponse.json(
    { error: 'Method not allowed' },
    { status: 405 }
  );
}

export async function DELETE() {
  return NextResponse.json(
    { error: 'Method not allowed' },
    { status: 405 }
  );
}