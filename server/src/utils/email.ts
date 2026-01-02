import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

const port = Number(process.env.EMAIL_PORT) || 465;

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.zoho.in',
  port: port,
  secure: port === 465,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },

  family: 4, 


  connectionTimeout: 60000, 
  greetingTimeout: 30000, 
  socketTimeout: 60000,

  keepAlive: true,
  pool: true
} as any);

export const sendOtpEmail = async (email: string, otp: string): Promise<boolean> => {
  const mailOptions = {
    from: `"Kwalify Security" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: 'Your Verification Code',
    html: `
      <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 8px;">
        <h2 style="color: #4F46E5;">Kwalify.AI</h2>
        <p>Your verification code is:</p>
        <h1 style="background: #f4f4f5; display: inline-block; padding: 10px 20px; border-radius: 5px; letter-spacing: 5px;">
          ${otp}
        </h1>
        <p style="color: #666; font-size: 12px; margin-top: 20px;">
          This code expires in 10 minutes. If you didn't request this, please ignore.
        </p>
      </div>
    `,
  };

  try {
    console.log(`📧 Attempting to send email via ${process.env.EMAIL_HOST}:${port}...`);
    await transporter.sendMail(mailOptions);
    console.log(`✅ OTP sent to ${email}`);
    return true;
  } catch (error) {
    console.error('❌ Email failed:', error);
    return false;
  }
};