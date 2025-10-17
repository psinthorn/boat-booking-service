import nodemailer from 'nodemailer';
import { ContactEmailData } from '@/lib/types/contact';

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

interface VerificationEmailData {
  email: string;
  name: string;
  verificationToken: string;
  verificationUrl: string;
}

class EmailService {
  private transporter: nodemailer.Transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: false, // true for 465, false for other ports
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  private async verifyConnection(): Promise<boolean> {
    try {
      await this.transporter.verify();
      console.log('SMTP connection verified successfully');
      return true;
    } catch (error) {
      console.error('SMTP connection failed:', error);
      return false;
    }
  }

  private generateVerificationEmailHTML(data: VerificationEmailData): string {
    return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Verify Your Email - Boat Booking Service</title>
        <style>
            body {
                font-family: Arial, sans-serif;
                line-height: 1.6;
                color: #333;
                max-width: 600px;
                margin: 0 auto;
                padding: 20px;
                background-color: #f4f4f4;
            }
            .email-container {
                background-color: white;
                padding: 30px;
                border-radius: 10px;
                box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            }
            .header {
                text-align: center;
                margin-bottom: 30px;
            }
            .logo {
                font-size: 24px;
                font-weight: bold;
                color: #2563eb;
                margin-bottom: 10px;
            }
            .title {
                color: #1f2937;
                font-size: 28px;
                margin-bottom: 20px;
            }
            .content {
                margin-bottom: 30px;
            }
            .verify-button {
                display: inline-block;
                background-color: #2563eb;
                color: white;
                padding: 15px 30px;
                text-decoration: none;
                border-radius: 8px;
                font-weight: bold;
                margin: 20px 0;
                text-align: center;
            }
            .verify-button:hover {
                background-color: #1d4ed8;
            }
            .alternative-link {
                background-color: #f3f4f6;
                padding: 15px;
                border-radius: 8px;
                margin: 20px 0;
                word-break: break-all;
            }
            .footer {
                margin-top: 40px;
                text-align: center;
                font-size: 14px;
                color: #6b7280;
                border-top: 1px solid #e5e7eb;
                padding-top: 20px;
            }
            .warning {
                background-color: #fef3c7;
                border-left: 4px solid #f59e0b;
                padding: 15px;
                margin: 20px 0;
            }
        </style>
    </head>
    <body>
        <div class="email-container">
            <div class="header">
                <div class="logo">🚤 Boat Booking Service</div>
                <h1 class="title">Verify Your Email Address</h1>
            </div>
            
            <div class="content">
                <p>Hello <strong>${data.name}</strong>,</p>
                
                <p>Welcome to Boat Booking Service! We're excited to have you join our community of boat tour enthusiasts.</p>
                
                <p>To complete your account setup and start booking amazing boat tours, please verify your email address by clicking the button below:</p>
                
                <div style="text-align: center;">
                    <a href="${data.verificationUrl}" class="verify-button">Verify Email Address</a>
                </div>
                
                <div class="warning">
                    <strong>⏰ Important:</strong> This verification link will expire in 24 hours for security reasons.
                </div>
                
                <p>If the button above doesn't work, you can copy and paste the following link into your browser:</p>
                
                <div class="alternative-link">
                    <small>${data.verificationUrl}</small>
                </div>
                
                <p>Once verified, you'll be able to:</p>
                <ul>
                    <li>🏝️ Book exciting island hopping tours</li>
                    <li>🌅 Reserve romantic sunset cruises</li>
                    <li>🎣 Join thrilling fishing expeditions</li>
                    <li>🐠 Explore amazing snorkeling adventures</li>
                    <li>📱 Access your personal booking dashboard</li>
                </ul>
                
                <p>If you didn't create an account with us, you can safely ignore this email.</p>
            </div>
            
            <div class="footer">
                <p>Best regards,<br>The Boat Booking Service Team</p>
                <p>
                    <small>
                        This email was sent to ${data.email}. 
                        If you have any questions, please contact our support team.
                    </small>
                </p>
            </div>
        </div>
    </body>
    </html>
    `;
  }

  private generateVerificationEmailText(data: VerificationEmailData): string {
    return `
Welcome to Boat Booking Service!

Hello ${data.name},

Thank you for signing up! To complete your account setup, please verify your email address.

Verification Link: ${data.verificationUrl}

This link will expire in 24 hours for security reasons.

Once verified, you'll be able to book exciting boat tours and access your personal dashboard.

If you didn't create an account with us, you can safely ignore this email.

Best regards,
The Boat Booking Service Team

---
This email was sent to ${data.email}.
    `.trim();
  }

  async sendVerificationEmail(data: VerificationEmailData): Promise<boolean> {
    try {
      // Check SMTP configuration
      if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
        console.log('SMTP not configured - verification email would be sent to:', data.email);
        console.log('Verification URL:', data.verificationUrl);
        return true; // Return true in development when SMTP is not configured
      }

      // Verify SMTP connection
      const isConnected = await this.verifyConnection();
      if (!isConnected) {
        throw new Error('SMTP connection failed');
      }

      const emailOptions: EmailOptions = {
        to: data.email,
        subject: '🚤 Verify Your Email - Boat Booking Service',
        html: this.generateVerificationEmailHTML(data),
        text: this.generateVerificationEmailText(data),
      };

      const result = await this.sendEmail(emailOptions);
      console.log('Verification email sent successfully to:', data.email);
      return result;
    } catch (error) {
      console.error('Failed to send verification email:', error);
      return false;
    }
  }

  async sendEmail(options: EmailOptions): Promise<boolean> {
    try {
      const mailOptions = {
        from: `"Boat Booking Service" <${process.env.SMTP_USER}>`,
        to: options.to,
        subject: options.subject,
        html: options.html,
        text: options.text,
      };

      const info = await this.transporter.sendMail(mailOptions);
      console.log('Email sent successfully:', {
        messageId: info.messageId,
        to: options.to,
        subject: options.subject,
      });
      
      return true;
    } catch (error) {
      console.error('Failed to send email:', error);
      return false;
    }
  }

  async sendWelcomeEmail(email: string, name: string): Promise<boolean> {
    const welcomeHTML = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Welcome to Boat Booking Service</title>
        <style>
            body {
                font-family: Arial, sans-serif;
                line-height: 1.6;
                color: #333;
                max-width: 600px;
                margin: 0 auto;
                padding: 20px;
                background-color: #f4f4f4;
            }
            .email-container {
                background-color: white;
                padding: 30px;
                border-radius: 10px;
                box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            }
            .header {
                text-align: center;
                margin-bottom: 30px;
            }
            .logo {
                font-size: 24px;
                font-weight: bold;
                color: #2563eb;
                margin-bottom: 10px;
            }
            .cta-button {
                display: inline-block;
                background-color: #2563eb;
                color: white;
                padding: 15px 30px;
                text-decoration: none;
                border-radius: 8px;
                font-weight: bold;
                margin: 20px 0;
            }
            .feature-list {
                background-color: #f8fafc;
                padding: 20px;
                border-radius: 8px;
                margin: 20px 0;
            }
        </style>
    </head>
    <body>
        <div class="email-container">
            <div class="header">
                <div class="logo">🚤 Boat Booking Service</div>
                <h1>Welcome Aboard, ${name}! 🎉</h1>
            </div>
            
            <div class="content">
                <p>Your email has been successfully verified and your account is now active!</p>
                
                <div class="feature-list">
                    <h3>🌊 What's Next?</h3>
                    <ul>
                        <li>🏝️ Browse our amazing island hopping tours</li>
                        <li>🌅 Book a romantic sunset cruise</li>
                        <li>🎣 Join our exciting fishing expeditions</li>
                        <li>🐠 Discover underwater wonders with snorkeling</li>
                    </ul>
                </div>
                
                <div style="text-align: center;">
                    <a href="${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/auth/signin" class="cta-button">
                        Start Booking Tours
                    </a>
                </div>
                
                <p>Thank you for choosing Boat Booking Service for your maritime adventures!</p>
            </div>
        </div>
    </body>
    </html>
    `;

    const welcomeText = `
Welcome to Boat Booking Service!

Hello ${name},

Your email has been successfully verified and your account is now active!

You can now:
- Browse our amazing island hopping tours
- Book romantic sunset cruises  
- Join exciting fishing expeditions
- Discover underwater wonders with snorkeling

Start booking: ${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/auth/signin

Thank you for choosing Boat Booking Service!

Best regards,
The Boat Booking Service Team
    `.trim();

    return this.sendEmail({
      to: email,
      subject: '🎉 Welcome to Boat Booking Service - Account Activated!',
      html: welcomeHTML,
      text: welcomeText,
    });
  }

  /**
   * Send notification to admin about new contact form submission
   */
  async sendAdminNotification(data: ContactEmailData): Promise<boolean> {
    try {
      const adminEmail = process.env.ADMIN_EMAIL || 'admin@boatbooking.com';
      
      const subject = `New Contact Form Submission - ${data.customerName}`;
      
      const html = this.generateAdminEmailTemplate(data);
      
      return this.sendEmail({
        to: adminEmail,
        subject,
        html,
      });
    } catch (error) {
      console.error('Failed to send admin notification:', error);
      return false;
    }
  }

  /**
   * Send confirmation email to customer
   */
  async sendCustomerConfirmation(data: ContactEmailData): Promise<boolean> {
    try {
      const subject = 'Thank you for contacting us - Boat Booking Service';
      
      const html = this.generateCustomerEmailTemplate(data);
      
      return this.sendEmail({
        to: data.customerEmail,
        subject,
        html,
      });
    } catch (error) {
      console.error('Failed to send customer confirmation:', error);
      return false;
    }
  }

  /**
   * Generate admin notification email template
   */
  private generateAdminEmailTemplate(data: ContactEmailData): string {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #2563eb; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #f8f9fa; }
          .section { margin-bottom: 20px; }
          .label { font-weight: bold; color: #2563eb; }
          .value { margin-bottom: 10px; }
          .message { background: white; padding: 15px; border-left: 4px solid #2563eb; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>New Contact Form Submission</h1>
          </div>
          
          <div class="content">
            <div class="section">
              <div class="label">Customer Information:</div>
              <div class="value">Name: ${data.customerName}</div>
              <div class="value">Email: ${data.customerEmail}</div>
              ${data.phone ? `<div class="value">Phone: ${data.phone}</div>` : ''}
            </div>

            ${data.tourInterest ? `
            <div class="section">
              <div class="label">Tour Interest:</div>
              <div class="value">${data.tourInterest}</div>
            </div>
            ` : ''}

            ${data.preferredDate ? `
            <div class="section">
              <div class="label">Preferred Date:</div>
              <div class="value">${new Date(data.preferredDate).toLocaleDateString()}</div>
            </div>
            ` : ''}

            ${data.groupSize ? `
            <div class="section">
              <div class="label">Group Size:</div>
              <div class="value">${data.groupSize}</div>
            </div>
            ` : ''}

            <div class="section">
              <div class="label">Preferred Contact Method:</div>
              <div class="value">${data.contactPreference === 'email' ? 'Email' : 'Phone'}</div>
            </div>

            <div class="section">
              <div class="label">Message:</div>
              <div class="message">${data.message.replace(/\n/g, '<br>')}</div>
            </div>

            <div class="section">
              <div class="label">Submission Details:</div>
              <div class="value">Submission ID: #${data.submissionId}</div>
              <div class="value">Submitted: ${new Date(data.submittedAt).toLocaleString()}</div>
            </div>
          </div>

          <div class="footer">
            <p>You can respond to this inquiry by replying to this email or managing it in the admin dashboard.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  /**
   * Generate customer confirmation email template
   */
  private generateCustomerEmailTemplate(data: ContactEmailData): string {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #2563eb, #059669); color: white; padding: 30px; text-align: center; }
          .content { padding: 30px; background: #f8f9fa; }
          .section { margin-bottom: 25px; }
          .highlight { background: white; padding: 20px; border-radius: 8px; border-left: 4px solid #2563eb; }
          .contact-info { background: white; padding: 20px; border-radius: 8px; }
          .footer { text-align: center; padding: 20px; color: #666; }
          .btn { display: inline-block; background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; margin: 10px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Thank You for Contacting Us!</h1>
            <p>We've received your inquiry and will respond within 2 hours</p>
          </div>
          
          <div class="content">
            <div class="section">
              <h2>Hello ${data.customerName.split(' ')[0]}!</h2>
              <p>Thank you for your interest in our boat tours. We're excited to help you plan an amazing experience on the water!</p>
            </div>

            <div class="section">
              <div class="highlight">
                <h3>Your Inquiry Summary:</h3>
                ${data.tourInterest ? `<p><strong>Tour Interest:</strong> ${data.tourInterest}</p>` : ''}
                ${data.preferredDate ? `<p><strong>Preferred Date:</strong> ${new Date(data.preferredDate).toLocaleDateString()}</p>` : ''}
                ${data.groupSize ? `<p><strong>Group Size:</strong> ${data.groupSize}</p>` : ''}
                <p><strong>Preferred Contact:</strong> ${data.contactPreference === 'email' ? 'Email' : 'Phone'}</p>
                <p><strong>Reference ID:</strong> #${data.submissionId}</p>
              </div>
            </div>

            <div class="section">
              <h3>What Happens Next?</h3>
              <p>Our booking specialists will review your inquiry and get back to you within <strong>2 hours</strong> during business hours (6:00 AM - 8:00 PM). We'll provide:</p>
              <ul>
                <li>Tour availability for your preferred date</li>
                <li>Detailed itinerary and pricing information</li>
                <li>Answers to any questions you may have</li>
                <li>Booking assistance if you're ready to reserve</li>
              </ul>
            </div>

            <div class="section">
              <div class="contact-info">
                <h3>Need Immediate Assistance?</h3>
                <p>If you have urgent questions or need to speak with someone right away:</p>
                <p><strong>Phone:</strong> +1 (555) 123-BOAT</p>
                <p><strong>Email:</strong> info@boatbooking.com</p>
                <p><strong>Hours:</strong> Mon-Sun: 6:00 AM - 8:00 PM</p>
              </div>
            </div>

            <div class="section" style="text-align: center;">
              <a href="${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/tours" class="btn">
                Browse Our Tours
              </a>
            </div>
          </div>

          <div class="footer">
            <p>Thank you for choosing our boat tour service!</p>
            <p>Follow us on social media for the latest updates and special offers.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  /**
   * Send both admin notification and customer confirmation
   */
  async sendContactFormEmails(data: ContactEmailData): Promise<{
    adminSent: boolean;
    customerSent: boolean;
  }> {
    const [adminSent, customerSent] = await Promise.all([
      this.sendAdminNotification(data),
      this.sendCustomerConfirmation(data)
    ]);

    return { adminSent, customerSent };
  }
}

// Create singleton instance
export const emailService = new EmailService();
export default emailService;