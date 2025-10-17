// All Notifications (Phase 4)
import { Client } from '@line/bot-sdk';
import nodemailer from 'nodemailer';
import twilio from 'twilio';

export interface NotificationData {
  to: string;
  subject?: string;
  message: string;
  type: 'email' | 'sms' | 'line' | 'whatsapp';
  bookingId?: string;
  templateData?: any;
}

export interface BookingConfirmationData {
  bookingId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  lineUserId?: string;
  tripName: string;
  tripDate: string;
  tripTime: string;
  seatCount: number;
  totalAmount: number;
  bookingStatus: string;
}

export interface VoucherData {
  bookingId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  lineUserId?: string;
  voucherCode: string;
  tripName: string;
  tripDate: string;
  tripTime: string;
  seatCount: number;
  totalAmount: number;
  qrCodeUrl?: string;
}

// Initialize service clients
let lineClient: Client | null = null;
let emailTransporter: any = null;
let twilioClient: any = null;

// Initialize LINE Bot client
function getLineClient(): Client {
  if (!lineClient) {
    const channelAccessToken = process.env.LINE_CHANNEL_ACCESS_TOKEN;
    if (!channelAccessToken) {
      throw new Error('LINE_CHANNEL_ACCESS_TOKEN is required');
    }
    lineClient = new Client({
      channelAccessToken
    });
  }
  return lineClient;
}

// Initialize email transporter (supports SendGrid and SES)
async function getEmailTransporter() {
  if (!emailTransporter) {
    const emailProvider = process.env.EMAIL_PROVIDER || 'sendgrid';
    
    if (emailProvider === 'sendgrid') {
      emailTransporter = nodemailer.createTransport({
        service: 'SendGrid',
        auth: {
          user: 'apikey',
          pass: process.env.SENDGRID_API_KEY
        }
      });
    } else if (emailProvider === 'ses') {
      // AWS SES configuration - requires aws-sdk
      emailTransporter = nodemailer.createTransport({
        host: 'email-smtp.' + (process.env.AWS_REGION || 'us-east-1') + '.amazonaws.com',
        port: 587,
        secure: false,
        auth: {
          user: process.env.AWS_SES_ACCESS_KEY_ID,
          pass: process.env.AWS_SES_SECRET_ACCESS_KEY
        }
      });
    } else {
      // Default SMTP configuration
      emailTransporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: parseInt(process.env.SMTP_PORT || '587'),
        secure: process.env.SMTP_SECURE === 'true',
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS
        }
      });
    }
  }
  return emailTransporter;
}

// Initialize Twilio client
function getTwilioClient() {
  if (!twilioClient) {
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    
    if (!accountSid || !authToken) {
      throw new Error('Twilio credentials are required');
    }
    
    twilioClient = twilio(accountSid, authToken);
  }
  return twilioClient;
}

// Email template generation
function generateEmailTemplate(message: string, templateData: any): string {
  const { customerName, bookingId, tripName, tripDate, tripTime, seatCount, totalAmount } = templateData;
  
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background-color: #2563eb; padding: 20px; text-align: center;">
        <h1 style="color: white; margin: 0;">Boat Booking Confirmation</h1>
      </div>
      
      <div style="padding: 20px; background-color: #f9fafb;">
        <h2 style="color: #1f2937;">Hello ${customerName}!</h2>
        <p style="color: #4b5563; font-size: 16px;">${message}</p>
        
        <div style="background-color: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="color: #1f2937; margin-top: 0;">Booking Details</h3>
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 8px 0; color: #6b7280; font-weight: bold;">Booking ID:</td>
              <td style="padding: 8px 0; color: #1f2937;">${bookingId}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #6b7280; font-weight: bold;">Trip:</td>
              <td style="padding: 8px 0; color: #1f2937;">${tripName}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #6b7280; font-weight: bold;">Date:</td>
              <td style="padding: 8px 0; color: #1f2937;">${tripDate}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #6b7280; font-weight: bold;">Time:</td>
              <td style="padding: 8px 0; color: #1f2937;">${tripTime}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #6b7280; font-weight: bold;">Seats:</td>
              <td style="padding: 8px 0; color: #1f2937;">${seatCount}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #6b7280; font-weight: bold;">Total Amount:</td>
              <td style="padding: 8px 0; color: #1f2937; font-weight: bold;">$${totalAmount}</td>
            </tr>
          </table>
        </div>
        
        <p style="color: #4b5563;">Thank you for choosing our boat booking service!</p>
      </div>
      
      <div style="background-color: #e5e7eb; padding: 15px; text-align: center; font-size: 12px; color: #6b7280;">
        <p>This is an automated message. Please do not reply to this email.</p>
      </div>
    </div>
  `;
}

export async function sendEmailNotification(data: NotificationData): Promise<boolean> {
  try {
    const transporter = await getEmailTransporter();
    
    const mailOptions = {
      from: process.env.EMAIL_FROM || 'noreply@boatbooking.com',
      to: data.to,
      subject: data.subject || 'Boat Booking Notification',
      html: data.templateData ? generateEmailTemplate(data.message, data.templateData) : data.message,
      text: data.message
    };

    const result = await transporter.sendMail(mailOptions);
    console.log('Email sent successfully:', { to: data.to, messageId: result.messageId });
    return true;
  } catch (error) {
    console.error('Error sending email notification:', error);
    return false;
  }
}

export async function sendSMSNotification(data: NotificationData): Promise<boolean> {
  try {
    const client = getTwilioClient();
    
    const message = await client.messages.create({
      body: data.message,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: data.to
    });

    console.log('SMS sent successfully:', { to: data.to, sid: message.sid });
    return true;
  } catch (error) {
    console.error('Error sending SMS notification:', error);
    return false;
  }
}

export async function sendLINENotification(data: NotificationData): Promise<boolean> {
  try {
    const client = getLineClient();
    
    // Send text message to LINE user
    await client.pushMessage(data.to, {
      type: 'text',
      text: data.message
    });

    console.log('LINE message sent successfully:', { to: data.to });
    return true;
  } catch (error) {
    console.error('Error sending LINE notification:', error);
    return false;
  }
}

export async function sendWhatsAppNotification(data: NotificationData): Promise<boolean> {
  try {
    const client = getTwilioClient();
    
    const message = await client.messages.create({
      body: data.message,
      from: `whatsapp:${process.env.TWILIO_WHATSAPP_NUMBER}`,
      to: `whatsapp:${data.to}`
    });

    console.log('WhatsApp message sent successfully:', { to: data.to, sid: message.sid });
    return true;
  } catch (error) {
    console.error('Error sending WhatsApp notification:', error);
    return false;
  }
}

/**
 * 🎯 Send booking confirmation notifications via multiple channels
 * Phase 4 implementation with LINE, Email, and WhatsApp support
 */
export async function sendBookingConfirmation(data: BookingConfirmationData): Promise<void> {
  const confirmationMessage = `🎉 Booking Confirmed!\n\nBooking ID: ${data.bookingId}\nTrip: ${data.tripName}\nDate: ${data.tripDate} at ${data.tripTime}\nSeats: ${data.seatCount}\nTotal: $${data.totalAmount}\n\nThank you ${data.customerName}! We look forward to seeing you aboard.`;

  const notifications: Promise<boolean>[] = [];

  try {
    // Send email notification
    notifications.push(
      sendEmailNotification({
        to: data.customerEmail,
        subject: `Booking Confirmation - ${data.bookingId}`,
        message: confirmationMessage,
        type: 'email',
        bookingId: data.bookingId,
        templateData: data
      })
    );

    // Send SMS notification
    if (data.customerPhone) {
      notifications.push(
        sendSMSNotification({
          to: data.customerPhone,
          message: confirmationMessage,
          type: 'sms',
          bookingId: data.bookingId
        })
      );
    }

    // Send LINE notification if LINE user ID is available
    if (data.lineUserId) {
      notifications.push(
        sendLINENotification({
          to: data.lineUserId,
          message: confirmationMessage,
          type: 'line',
          bookingId: data.bookingId
        })
      );
    }

    // Wait for all notifications to complete
    const results = await Promise.allSettled(notifications);
    
    // Log results
    results.forEach((result, index) => {
      const channel = index === 0 ? 'Email' : index === 1 ? 'SMS' : 'LINE';
      if (result.status === 'fulfilled' && result.value) {
        console.log(`${channel} booking confirmation sent successfully for ${data.bookingId}`);
      } else {
        console.error(`Failed to send ${channel} booking confirmation for ${data.bookingId}`);
      }
    });

  } catch (error) {
    console.error('Error sending booking confirmation:', error);
    throw new Error(`Failed to send booking confirmation for ${data.bookingId}`);
  }
}

/**
 * 🎯 Send booking voucher notifications with QR codes
 * Phase 4 implementation for voucher delivery
 */
export async function sendVoucher(data: VoucherData): Promise<void> {
  const voucherMessage = `🎫 Your Booking Voucher\n\nVoucher Code: ${data.voucherCode}\nBooking ID: ${data.bookingId}\nTrip: ${data.tripName}\nDate: ${data.tripDate} at ${data.tripTime}\nSeats: ${data.seatCount}\n\nPlease present this voucher at check-in. Safe travels, ${data.customerName}!`;

  const notifications: Promise<boolean>[] = [];

  try {
    // Enhanced email with voucher template
    const voucherEmailTemplate = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background-color: #059669; padding: 20px; text-align: center;">
          <h1 style="color: white; margin: 0;">🎫 Your Booking Voucher</h1>
        </div>
        
        <div style="padding: 20px; background-color: #f9fafb;">
          <h2 style="color: #1f2937;">Dear ${data.customerName},</h2>
          <p style="color: #4b5563; font-size: 16px;">Your booking voucher is ready! Please save this email or take a screenshot for check-in.</p>
          
          <div style="background-color: white; padding: 20px; border-radius: 8px; margin: 20px 0; border: 2px dashed #059669;">
            <div style="text-align: center; margin-bottom: 20px;">
              <h3 style="color: #059669; margin: 0;">VOUCHER CODE</h3>
              <div style="font-size: 24px; font-weight: bold; color: #1f2937; padding: 10px; background-color: #f3f4f6; border-radius: 4px; margin: 10px 0;">${data.voucherCode}</div>
            </div>
            
            ${data.qrCodeUrl ? `<div style="text-align: center; margin: 20px 0;">
              <img src="${data.qrCodeUrl}" alt="QR Code" style="max-width: 200px;">
              <p style="font-size: 12px; color: #6b7280;">Scan this QR code at check-in</p>
            </div>` : ''}
            
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 8px 0; color: #6b7280; font-weight: bold;">Booking ID:</td>
                <td style="padding: 8px 0; color: #1f2937;">${data.bookingId}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #6b7280; font-weight: bold;">Trip:</td>
                <td style="padding: 8px 0; color: #1f2937;">${data.tripName}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #6b7280; font-weight: bold;">Date:</td>
                <td style="padding: 8px 0; color: #1f2937;">${data.tripDate}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #6b7280; font-weight: bold;">Time:</td>
                <td style="padding: 8px 0; color: #1f2937;">${data.tripTime}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #6b7280; font-weight: bold;">Seats:</td>
                <td style="padding: 8px 0; color: #1f2937;">${data.seatCount}</td>
              </tr>
            </table>
          </div>
          
          <div style="background-color: #fef3c7; padding: 15px; border-radius: 6px; border-left: 4px solid #f59e0b;">
            <p style="margin: 0; color: #92400e; font-weight: bold;">Important:</p>
            <ul style="color: #92400e; margin: 5px 0;">
              <li>Please arrive 15 minutes before departure</li>
              <li>Bring a valid ID for verification</li>
              <li>Present this voucher at check-in</li>
            </ul>
          </div>
        </div>
        
        <div style="background-color: #e5e7eb; padding: 15px; text-align: center; font-size: 12px; color: #6b7280;">
          <p>Thank you for choosing our boat booking service!</p>
        </div>
      </div>
    `;

    // Send voucher email
    notifications.push(
      sendEmailNotification({
        to: data.customerEmail,
        subject: `Voucher Ready - ${data.voucherCode}`,
        message: voucherEmailTemplate,
        type: 'email',
        bookingId: data.bookingId
      })
    );

    // Send WhatsApp voucher if phone number is available
    if (data.customerPhone) {
      notifications.push(
        sendWhatsAppNotification({
          to: data.customerPhone,
          message: voucherMessage,
          type: 'whatsapp',
          bookingId: data.bookingId
        })
      );
    }

      // Send LINE voucher with rich message if LINE user ID is available
      if (data.lineUserId) {
        const lineClient = getLineClient();
        
        // Send rich flex message for voucher
        const flexMessage = {
          type: 'flex' as const,
          altText: `Voucher: ${data.voucherCode}`,
          contents: {
            type: 'bubble' as const,
            header: {
              type: 'box' as const,
              layout: 'vertical' as const,
              contents: [
                {
                  type: 'text' as const,
                  text: '🎫 VOUCHER',
                  weight: 'bold' as const,
                  color: '#ffffff',
                  size: 'md' as const
                }
              ],
              backgroundColor: '#059669'
            },
            body: {
              type: 'box' as const,
              layout: 'vertical' as const,
              contents: [
                {
                  type: 'text' as const,
                  text: data.voucherCode,
                  weight: 'bold' as const,
                  size: 'xl' as const,
                  color: '#1f2937'
                },
                {
                  type: 'separator' as const,
                  margin: 'md' as const
                },
                {
                  type: 'box' as const,
                  layout: 'vertical' as const,
                  margin: 'md' as const,
                  contents: [
                    {
                      type: 'text' as const,
                      text: `Trip: ${data.tripName}`,
                      size: 'sm' as const,
                      color: '#666666'
                    },
                    {
                      type: 'text' as const,
                      text: `${data.tripDate} at ${data.tripTime}`,
                      size: 'sm' as const,
                      color: '#666666'
                    },
                    {
                      type: 'text' as const,
                      text: `Seats: ${data.seatCount}`,
                      size: 'sm' as const,
                      color: '#666666'
                    }
                  ]
                }
              ]
            }
          }
        };

        notifications.push(
          lineClient.pushMessage(data.lineUserId, flexMessage).then(() => true).catch(() => false)
        );
      }    // Wait for all notifications to complete
    const results = await Promise.allSettled(notifications);
    
    // Log results
    results.forEach((result, index) => {
      const channels = ['Email', 'WhatsApp', 'LINE'];
      const channel = channels[index];
      if (result.status === 'fulfilled' && result.value) {
        console.log(`${channel} voucher sent successfully for ${data.bookingId}`);
      } else {
        console.error(`Failed to send ${channel} voucher for ${data.bookingId}`);
      }
    });

  } catch (error) {
    console.error('Error sending voucher:', error);
    throw new Error(`Failed to send voucher for ${data.bookingId}`);
  }
}

export async function sendPaymentConfirmation(
  customerEmail: string,
  customerPhone: string,
  bookingId: string,
  paymentAmount: number
): Promise<void> {
  const message = `Payment of $${paymentAmount} received for booking ${bookingId}. Your booking is now confirmed!`;
  
  await Promise.all([
    sendEmailNotification({
      to: customerEmail,
      subject: 'Payment Confirmation',
      message,
      type: 'email',
      bookingId
    }),
    sendSMSNotification({
      to: customerPhone,
      message,
      type: 'sms',
      bookingId
    })
  ]);
}