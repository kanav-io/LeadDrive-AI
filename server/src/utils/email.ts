import dotenv from 'dotenv';

dotenv.config();

export const sendOtpEmail = async (email: string, otp: string): Promise<boolean> => {
  // ⚠️ Sandbox Mode: Must use 'onboarding@resend.dev' until you verify your domain
  const SENDER_EMAIL = 'security@mail.kwalify.in'; 
  const API_KEY = process.env.EMAIL_PASS;

  if (!API_KEY) {
    console.error('❌ Resend API Key (EMAIL_PASS) is missing.');
    return false;
  }

  try {
    console.log(`📧 Sending email via Resend API (HTTP)...`);
    
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`,
      },
      body: JSON.stringify({
        from: `Kwalify Security <${SENDER_EMAIL}>`,
        to: [email], 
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
        `
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('❌ Resend API Error:', JSON.stringify(errorData));
      return false;
    }

    // ✅ FIX: We tell TypeScript explicitly that 'data' has an 'id' property
    const data = await response.json() as { id: string };
    console.log(`✅ Email sent successfully! ID: ${data.id}`);
    return true;

  } catch (error) {
    console.error('❌ Network Error:', error);
    return false;
  }
};