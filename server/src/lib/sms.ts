// valid as of 2025
export async function sendToTwilio(to: string, text: string, credentials: { accountSid: string, authToken: string, fromNumber: string }) {
    const url = `https://api.twilio.com/2010-04-01/Accounts/${credentials.accountSid}/Messages.json`;
  
    // Create Basic Auth header (AccountSid:AuthToken base64 encoded)
    const auth = Buffer.from(`${credentials.accountSid}:${credentials.authToken}`).toString('base64');
  
    // Twilio requires form-urlencoded body
    const formData = new URLSearchParams();
    formData.append('To', to);
    formData.append('From', credentials.fromNumber);
    formData.append('Body', text);
  
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${auth}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: formData.toString(),
    });
  
    if (!response.ok) {
      const err = await response.json();
      throw new Error(`Twilio API Error: ${JSON.stringify(err)}`);
    }
  }