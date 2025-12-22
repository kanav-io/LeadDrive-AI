// valid as of 2025
export async function sendToMeta(to: string, text: string, credentials: { phoneId: string, accessToken: string }) {
  const url = `https://graph.facebook.com/v17.0/${credentials.phoneId}/messages`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${credentials.accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      to: to,
      type: 'text',
      text: { body: text },
    }),
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(`WhatsApp API Error: ${JSON.stringify(err)}`);
  }
}