// valid as of 2025
export async function sendToTelegram(chatId: string, text: string, token: string) {
    const url = `https://api.telegram.org/bot${token}/sendMessage`;
  
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: text
      })
    });
  
    if (!response.ok) {
      const err = await response.json();
      throw new Error(`Telegram API Error: ${JSON.stringify(err)}`);
    }
  }