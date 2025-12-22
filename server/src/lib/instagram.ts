// valid as of 2025
export async function sendToInstagram(recipientId: string, text: string, credentials: { pageAccessToken: string }) {
    // Note: For IG, we usually post to 'me/messages' using the Page Token
    const url = `https://graph.facebook.com/v17.0/me/messages?access_token=${credentials.pageAccessToken}`;
  
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        recipient: { id: recipientId },
        message: { text: text },
        messaging_type: 'RESPONSE'
      }),
    });
  
    if (!response.ok) {
      const err = await response.json();
      throw new Error(`Instagram API Error: ${JSON.stringify(err)}`);
    }
  }