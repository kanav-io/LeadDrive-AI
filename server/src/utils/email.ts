import dotenv from 'dotenv';

dotenv.config();

// ⚠️ REPLACE THIS with your actual hosted logo URL (e.g. from your S3 bucket or website)
const BRAND_LOGO_URL = 'https://www.kwalify.in/icon.png'; 
const SENDER_EMAIL = 'Kwalify Security <security@mail.kwalify.in>';

const getEmailTemplate = (headerText: string, bodyContent: string): string => {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${headerText}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; margin: 0; padding: 0; background-color: #f4f4f5; }
    .container { max-width: 600px; margin: 40px auto; background: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 4px rgba(0,0,0,0.05); }
    .header { background: #0F111A; padding: 30px; text-align: center; }
    .logo-img { display: block; margin: 0 auto; height: 40px; width: auto; }
    .content { padding: 40px; color: #333333; }
    .otp-box { background: #f0f2f5; border-radius: 8px; padding: 15px; text-align: center; margin: 25px 0; letter-spacing: 8px; font-size: 32px; font-weight: 700; color: #111827; border: 1px solid #e5e7eb; }
    .footer { background: #fafafa; padding: 20px; text-align: center; font-size: 12px; color: #6b7280; border-top: 1px solid #eaeaea; }
    .warning { font-size: 13px; color: #6b7280; margin-top: 30px; border-top: 1px solid #eaeaea; padding-top: 20px; }
    .btn { display: inline-block; background-color: #6366f1; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: 600; margin-top: 20px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <img src="${BRAND_LOGO_URL}" alt="Kwalify.AI" class="logo-img" />
    </div>
    <div class="content">
      ${bodyContent}
    </div>
    <div class="footer">
      &copy; ${new Date().getFullYear()} Kwalify Inc. Enterprise System.<br>
      This is an automated security message. Please do not reply.
    </div>
  </div>
</body>
</html>
  `;
};

export const sendOtpEmail = async (email: string, otp: string): Promise<boolean> => {
  const API_KEY = process.env.EMAIL_PASS;

  if (!API_KEY) {
    console.error('❌ Resend API Key (EMAIL_PASS) is missing.');
    return false;
  }

  const content = `
    <h2 style="margin-top: 0; color: #111827;">Verify your identity</h2>
    <p>We received a request to access your Kwalify account. Use the secure code below to complete your verification:</p>
    
    <div class="otp-box">${otp}</div>
    
    <p><strong>This code expires in 10 minutes.</strong></p>
    <div class="warning">
      If you did not request this code, please ignore this email or contact your administrator immediately.
    </div>
  `;

  try {
    console.log(`📧 Sending OTP email via Resend...`);
    
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`,
      },
      body: JSON.stringify({
        from: SENDER_EMAIL,
        to: [email], 
        subject: 'Your Verification Code',
        html: getEmailTemplate('Verify Identity', content),
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('❌ Resend API Error:', JSON.stringify(errorData));
      return false;
    }

    const data = await response.json() as { id: string };
    console.log(`✅ Email sent successfully! ID: ${data.id}`);
    return true;

  } catch (error) {
    console.error('❌ Network Error:', error);
    return false;
  }
};

export const sendPasswordResetSuccessEmail = async (email: string): Promise<boolean> => {
  const API_KEY = process.env.EMAIL_PASS;

  if (!API_KEY) {
    console.error('❌ Resend API Key (EMAIL_PASS) is missing.');
    return false;
  }

  const content = `
    <h2 style="margin-top: 0; color: #111827;">Password Updated</h2>
    <p>This is a confirmation that the password for your Kwalify account <strong>${email}</strong> has just been changed.</p>
    
    <div style="text-align: center;">
      <a href="https://kwalify.in/login" class="btn">Return to Login</a>
    </div>

    <div class="warning">
      <strong>Security Notice:</strong> If you did not perform this change, please contact support immediately to lock your account.
    </div>
  `;

  try {
    console.log(`📧 Sending Success email via Resend...`);
    
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`,
      },
      body: JSON.stringify({
        from: SENDER_EMAIL,
        to: [email], 
        subject: 'Security Alert: Password Changed',
        html: getEmailTemplate('Password Reset Successful', content),
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('❌ Resend API Error:', JSON.stringify(errorData));
      return false;
    }

    const data = await response.json() as { id: string };
    console.log(`✅ Success Email sent! ID: ${data.id}`);
    return true;

  } catch (error) {
    console.error('❌ Network Error:', error);
    return false;
  }
};