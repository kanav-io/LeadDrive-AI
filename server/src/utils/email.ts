import dotenv from 'dotenv';

dotenv.config();

// ⚠️ Ensure this URL points to a PNG/JPG that looks good on a Dark Background
const BRAND_LOGO_URL = 'https://kwalify.in/icon.png'; 
const SENDER_EMAIL = 'Kwalify Security <security@mail.kwalify.in>';

// --- HELPER: Enterprise Dark-Themed Email Template ---
const getEmailTemplate = (headerText: string, bodyContent: string): string => {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${headerText}</title>
  <style>
    /* Reset & Basics */
    body { margin: 0; padding: 0; background-color: #f4f4f5; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; }
    
    /* Container */
    .container { 
      max-width: 600px; 
      margin: 40px auto; 
      background: #ffffff; 
      border-radius: 12px; 
      overflow: hidden; 
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06); 
    }

    /* HEADER: Matches your Website Dark Mode */
    .header { 
      background-color: #0F111A; /* Your App Background Color */
      padding: 30px 20px; 
      text-align: center; 
      border-bottom: 1px solid #1f2937;
    }

    /* Logo & Brand Name Layout */
    .brand-container {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 12px;
    }
    .logo-img { 
      height: 32px; 
      width: auto; 
      vertical-align: middle; 
    }
    .brand-text {
      color: #ffffff;
      font-size: 24px;
      font-weight: 700;
      letter-spacing: -0.5px;
      vertical-align: middle;
      display: inline-block;
      margin-left: 10px;
    }
    .brand-accent {
      color: #6366f1; /* Indigo-500 */
    }

    /* Body */
    .content { padding: 40px; color: #374151; font-size: 16px; line-height: 1.6; }
    
    /* OTP Box */
    .otp-box { 
      background: #F3F4F6; 
      border: 1px solid #E5E7EB; 
      border-radius: 8px; 
      padding: 16px; 
      text-align: center; 
      margin: 30px 0; 
      letter-spacing: 8px; 
      font-size: 36px; 
      font-weight: 800; 
      color: #111827; 
      font-family: monospace;
    }

    /* Footer */
    .footer { 
      background: #F9FAFB; 
      padding: 24px; 
      text-align: center; 
      font-size: 12px; 
      color: #6B7280; 
      border-top: 1px solid #F3F4F6; 
    }
    
    /* Utility */
    .btn { 
      display: inline-block; 
      background-color: #4F46E5; 
      color: white !important; 
      padding: 14px 28px; 
      border-radius: 8px; 
      text-decoration: none; 
      font-weight: 600; 
      margin-top: 20px; 
    }
    .warning { 
      font-size: 13px; 
      color: #6B7280; 
      background: #FEF2F2; 
      color: #991B1B;
      padding: 12px;
      border-radius: 6px;
      margin-top: 30px; 
    }
  </style>
</head>
<body>
  <div class="container">
    
    <div class="header">
      <div style="text-align: center;">
        <img src="${BRAND_LOGO_URL}" alt="Logo" class="logo-img" />
        
        <span class="brand-text">Kwalify<span class="brand-accent">.AI</span></span>
      </div>
    </div>

    <div class="content">
      ${bodyContent}
    </div>

    <div class="footer">
      <p>&copy; ${new Date().getFullYear()} Kwalify Inc. Enterprise System.</p>
      <p>123 Innovation Dr, Tech City, India</p>
      <p style="margin-top: 10px;">This is an automated security message. Please do not reply.</p>
    </div>
  </div>
</body>
</html>
  `;
};

// --- API FUNCTIONS ---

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
    
    <p style="font-size: 14px; color: #6B7280;">This code expires in 10 minutes.</p>
    
    <div class="warning">
      <strong>Security Notice:</strong> If you did not request this code, please ignore this email. Your account remains secure.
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
        subject: `Your Kwalify Verification Code: ${otp}`,
        html: getEmailTemplate('Verify Identity', content),
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('❌ Resend API Error:', JSON.stringify(errorData));
      return false;
    }
    return true;
  } catch (error) {
    console.error('❌ Network Error:', error);
    return false;
  }
};

export const sendPasswordResetSuccessEmail = async (email: string): Promise<boolean> => {
  const API_KEY = process.env.EMAIL_PASS;

  if (!API_KEY) return false;

  const content = `
    <h2 style="margin-top: 0; color: #111827;">Password Changed Successfully</h2>
    <p>This is a confirmation that the password for your Kwalify account <strong>${email}</strong> has just been updated.</p>
    
    <div style="text-align: center; margin: 30px 0;">
      <a href="https://kwalify.in/login" class="btn">Return to Login</a>
    </div>

    <div class="warning">
      <strong>Did not perform this change?</strong><br/>
      Please contact support immediately at support@kwalify.in to lock your account.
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

    if (!response.ok) return false;
    return true;
  } catch (error) {
    return false;
  }
};