// Test script for email service
import { emailService } from './lib/services/emailService.js';

async function testEmailService() {
  console.log('Testing email service...');
  
  try {
    const result = await emailService.sendVerificationEmail({
      email: 'test@samui-transfers.com',
      name: 'Test User',
      verificationToken: 'test-token-123',
      verificationUrl: 'http://localhost:3000/auth/verify-email?token=test-token-123'
    });
    
    console.log('Email sent successfully:', result);
  } catch (error) {
    console.error('Email service error:', error);
  }
}

testEmailService();