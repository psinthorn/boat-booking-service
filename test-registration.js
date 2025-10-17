// Test registration with email verification
const nodemailer = require('nodemailer');
const crypto = require('crypto');

console.log('Testing complete registration flow with email...');

// Email service (simplified version of your emailService.ts)
class EmailService {
  constructor() {
    this.transporter = nodemailer.createTransport({
      host: 'bh-ht-6.webhostbox.net',
      port: 587,
      secure: false,
      auth: {
        user: 'smtp@samui-transfers.com',
        pass: 'SmTSS0991087999',
      },
    });
  }

  async sendVerificationEmail(data) {
    const { email, name, verificationToken, verificationUrl } = data;
    
    const html = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Verify Your Email - Boat Booking Service</title>
        <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .button { display: inline-block; background: #667eea; color: white !important; padding: 15px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
            .button:hover { background: #5a6fd8; }
            .footer { text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; color: #666; font-size: 14px; }
        </style>
    </head>
    <body>
        <div class="header">
            <h1>🚤 Welcome to Boat Booking Service!</h1>
        </div>
        <div class="content">
            <h2>Hello ${name}!</h2>
            <p>Thank you for registering with Boat Booking Service. You're just one step away from booking amazing boat tours!</p>
            <p>Please verify your email address by clicking the button below:</p>
            <div style="text-align: center;">
                <a href="${verificationUrl}" class="button">Verify Email Address</a>
            </div>
            <p>Or copy and paste this link into your browser:</p>
            <p style="word-break: break-all; background: #e9e9e9; padding: 10px; border-radius: 5px;">${verificationUrl}</p>
            <p><strong>Important:</strong> This verification link will expire in 24 hours for security reasons.</p>
            <p>If you didn't create an account with us, please ignore this email.</p>
        </div>
        <div class="footer">
            <p>Best regards,<br>The Boat Booking Service Team</p>
            <p>This is an automated email. Please do not reply to this message.</p>
        </div>
    </body>
    </html>`;

    const mailOptions = {
      from: '"Boat Booking Service" <smtp@samui-transfers.com>',
      to: email,
      subject: 'Verify Your Email - Boat Booking Service',
      html: html,
      text: `Hello ${name}! Please verify your email by visiting: ${verificationUrl}`
    };

    try {
      const info = await this.transporter.sendMail(mailOptions);
      console.log('✓ Verification email sent successfully!');
      console.log('  Message ID:', info.messageId);
      console.log('  To:', email);
      console.log('  Subject:', mailOptions.subject);
      return { success: true, messageId: info.messageId };
    } catch (error) {
      console.error('✗ Failed to send verification email:', error.message);
      return { success: false, error: error.message };
    }
  }
}

// Test the complete flow
async function testRegistrationFlow() {
  console.log('\n🧪 Testing Registration Flow with Email Verification\n');
  
  // Simulate user registration data
  const userData = {
    email: 'smtp@samui-transfers.com', // Using your existing email
    password: 'TestPassword123!',
    name: 'Test User'
  };
  
  // Generate verification token (as your API does)
  const verificationToken = crypto.randomBytes(32).toString('hex');
  const verificationUrl = `http://localhost:3000/auth/verify-email?token=${verificationToken}`;
  
  console.log('1. User Registration Data:');
  console.log('   Email:', userData.email);
  console.log('   Name:', userData.name);
  console.log('   Password:', '***hidden***');
  console.log('   Token:', verificationToken.substring(0, 16) + '...');
  
  console.log('\n2. Sending Verification Email...');
  
  const emailService = new EmailService();
  const emailResult = await emailService.sendVerificationEmail({
    email: userData.email,
    name: userData.name,
    verificationToken: verificationToken,
    verificationUrl: verificationUrl
  });
  
  if (emailResult.success) {
    console.log('\n✅ REGISTRATION FLOW TEST SUCCESSFUL!');
    console.log('\nNext steps would be:');
    console.log('- User clicks the verification link');
    console.log('- API validates the token');
    console.log('- User account is activated');
    console.log('- Welcome email is sent');
    
    return {
      success: true,
      userData,
      verificationToken,
      verificationUrl,
      emailResult
    };
  } else {
    console.log('\n❌ REGISTRATION FLOW TEST FAILED!');
    console.log('Error:', emailResult.error);
    return { success: false, error: emailResult.error };
  }
}

// Run the test
testRegistrationFlow().catch(console.error);