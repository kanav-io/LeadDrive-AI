import { sendToMeta } from './whatsapp';
import { sendToTelegram } from './telegram';
import { sendToInstagram } from './instagram'; 

export type Platform = 'telegram' | 'whatsapp' | 'instagram' ;

export async function dispatchMessage(
  platform: Platform, 
  integrations: any, // This is 'client.integrations' from your DB
  to: string, 
  text: string
) {
  console.log(`[Dispatcher] 🚀 Routing message via ${platform}...`);

  if (!integrations) {
    throw new Error(`[Dispatcher] No integrations config provided.`);
  }

  switch (platform) {
    // ====================================================
    // 🔵 TELEGRAM
    // ====================================================
    case 'telegram':
      // ✅ FIX: Access nested 'telegram' object first
      const tgToken = integrations.telegram?.botToken;
      
      if (!tgToken) {
        throw new Error("Telegram Bot Token missing. Expected path: integrations.telegram.botToken");
      }
      
      await sendToTelegram(to, text, tgToken.trim());
      break;

    // ====================================================
    // 📸 INSTAGRAM
    // ====================================================
    case 'instagram':
      // ✅ FIX: Access nested 'instagram' object
      const igToken = integrations.instagram?.accessToken;
      
      if (!igToken) {
        throw new Error("Instagram Access Token missing. Expected path: integrations.instagram.accessToken");
      }
      
      // Pass the specific credentials needed for Instagram
      await sendToInstagram(to, text, igToken.trim());
      break;

    // ====================================================
    // 🟢 WHATSAPP
    // ====================================================
    case 'whatsapp':
      // Ensure 'sendToMeta' knows how to parse your specific structure
      await sendToMeta(to, text, integrations);
      break;

    default:
      throw new Error(`Unsupported platform: ${platform}`);
  }
}