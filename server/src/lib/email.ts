// valid as of 2025
export async function sendToEmail(toEmail: string, subject: string, text: string, credentials: { apiKey: string, fromEmail: string }) {
    const url = 'https://api.sendgrid.com/v3/mail/send';
  
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${credentials.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        personalizations: [{ to: [{ email: toEmail }] }],
        from: { email: credentials.fromEmail },
        subject: subject,
        content: [{ type: 'text/plain', value: text }]
      }),
    });
  
    if (!response.ok) {
      // SendGrid errors often come as text or distinct JSON
      const err = await response.text(); 
      throw new Error(`SendGrid API Error: ${err}`);
    }
  }