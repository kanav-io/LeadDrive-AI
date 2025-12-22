import { sendToMeta } from './whatsapp';
import { sendToTelegram } from './telegram';
import { sendToInstagram } from './instagram'; 
import { sendToTwilio } from './sms';
import { sendToEmail } from './email'; 

export type Platform = 'telegram' | 'whatsapp' | 'instagram' | 'sms' | 'email';

export async function dispatchMessage(
  platform: Platform, 
  credentials: any, // This is client.integrations from your DB
  to: string, 
  text: string
) {
  console.log(`[Dispatcher] 🚀 Routing message via ${platform}...`);

  if (!credentials) {
    throw new Error(`[Dispatcher] No credentials provided for platform: ${platform}`);
  }

  switch (platform) {
    case 'telegram':
      // Schema Key: telegramBotToken
      const tgToken = credentials.telegramBotToken;
      if (!tgToken) throw new Error("Telegram Bot Token missing in DB (telegramBotToken)");
      await sendToTelegram(to, text, tgToken.trim());
      break;

    case 'sms':
      // ✅ TWILIO FIX: Matching your Zod Schema keys exactly
      // Schema Keys: twilioAccountSid, twilioAuthToken, twilioPhoneNumber
      if (!credentials.twilioAccountSid || !credentials.twilioAuthToken || !credentials.twilioPhoneNumber) {
        throw new Error("Missing Twilio credentials in DB (SID, Token, or Phone Number)");
      }

      await sendToTwilio(to, text, {
        accountSid: credentials.twilioAccountSid,
        authToken: credentials.twilioAuthToken,
        fromNumber: credentials.twilioPhoneNumber
      });
      break;

    case 'whatsapp':
      // Meta usually requires phoneId and accessToken. 
      // Ensure these are saved in your integrations JSON accordingly.
      await sendToMeta(to, text, credentials);
      break;

    case 'email':
      // Schema Keys: emailProvider, smtpHost, smtpPort, smtpUser, smtpPass
      await sendToEmail(to, "New Message from AI Agent", text, credentials);
      break;

    default:
      throw new Error(`Unsupported platform: ${platform}`);
  }
}