const nodemailer = require('nodemailer');

console.log('Testing SMTP connection...');

const transporter = nodemailer.createTransport({
  host: 'bh-ht-6.webhostbox.net',
  port: 587,
  secure: false,
  auth: {
    user: 'smtp@samui-transfers.com',
    pass: 'SmTSS0991087999',
  },
});

async function testConnection() {
  try {
    console.log('Verifying SMTP connection...');
    await transporter.verify();
    console.log('✓ SMTP connection verified successfully!');
    
    console.log('Sending test email...');
    const info = await transporter.sendMail({
      from: '"Boat Booking Service" <smtp@samui-transfers.com>',
      to: 'smtp@samui-transfers.com',
      subject: 'SMTP Test Email',
      text: 'This is a test email to verify SMTP functionality.',
      html: '<p>This is a <strong>test email</strong> to verify SMTP functionality.</p>',
    });
    
    console.log('✓ Email sent successfully!');
    console.log('Message ID:', info.messageId);
    return true;
  } catch (error) {
    console.error('✗ SMTP test failed:', error);
    return false;
  }
}

testConnection();