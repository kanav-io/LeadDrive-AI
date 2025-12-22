import { FastifyInstance } from 'fastify';
import { messageQueue } from '../lib/queue';

import formBody from '@fastify/formbody';
import multipart from '@fastify/multipart';

export default async function webhookRoutes(server: FastifyInstance) {
  
  // Register plugins to handle SMS (UrlEncoded) and Email (Multipart)
  await server.register(formBody);
  await server.register(multipart, { attachFieldsToBody: true });

  // =========================================
  // 🔵 TELEGRAM WEBHOOK (JSON)
  // URL: POST /:clientId/telegram
  // =========================================
  server.post<{ Params: { clientId: string } }>('/:clientId/telegram', async (req, reply) => {
    const { clientId } = req.params;
    const body = req.body as any;
    const message = body.message;

    if (message?.text) {
      console.log(`📩 [Telegram] ${clientId} msg from ${message.chat.id}`);
      await messageQueue.add('telegram-msg', {
        clientId,
        platform: 'telegram',
        from: String(message.chat.id),
        text: message.text
      }); 
    }
    return { status: 'ok' };
  });

  // =========================================
  // 🟢 WHATSAPP & INSTAGRAM WEBHOOKS (Meta)
  // URL: GET/POST /:clientId/whatsapp
  // URL: GET/POST /:clientId/instagram
  // =========================================
  
  // Shared Meta Verification Handler
  const verifyMeta = async (req: any, reply: any) => {
    const mode = req.query['hub.mode'];
    const token = req.query['hub.verify_token'];
    const challenge = req.query['hub.challenge'];
    
    // In production, you might check: process.env[`VERIFY_TOKEN_${req.params.clientId.toUpperCase()}`]
    if (mode === 'subscribe' && token === process.env.META_VERIFY_TOKEN) {
      return reply.code(200).send(challenge);
    }
    return reply.code(403).send('Forbidden');
  };

  server.get<{ Params: { clientId: string } }>('/:clientId/whatsapp', verifyMeta);
  server.get<{ Params: { clientId: string } }>('/:clientId/instagram', verifyMeta);

  // WhatsApp Incoming
  server.post<{ Params: { clientId: string } }>('/:clientId/whatsapp', async (req, reply) => {
    const { clientId } = req.params;
    const body = req.body as any;
    const message = body.entry?.[0]?.changes?.[0]?.value?.messages?.[0];

    if (message?.type === 'text') {
      console.log(`📩 [WhatsApp] ${clientId} msg from ${message.from}`);
      await messageQueue.add('whatsapp-msg', {
        clientId,
        platform: 'whatsapp',
        from: message.from,
        text: message.text.body
      });
    }
    return { status: 'received' };
  });

  // Instagram Incoming
  server.post<{ Params: { clientId: string } }>('/:clientId/instagram', async (req, reply) => {
    const { clientId } = req.params;
    const body = req.body as any;
    
    // Instagram messaging payload structure inside 'entry'
    const messaging = body.entry?.[0]?.messaging?.[0];

    if (messaging?.message?.text) {
      console.log(`📩 [Instagram] ${clientId} msg from ${messaging.sender.id}`);
      await messageQueue.add('instagram-msg', {
        clientId,
        platform: 'instagram',
        from: messaging.sender.id, // This is an Instagram-scoped ID (IGSID)
        text: messaging.message.text
      });
    }
    return { status: 'received' };
  });

  // =========================================
  // 🟠 SMS WEBHOOK (Twilio style)
  // URL: POST /:clientId/sms
  // Payload: application/x-www-form-urlencoded
  // =========================================
  server.post<{ Params: { clientId: string } }>('/:clientId/sms', async (req, reply) => {
    const { clientId } = req.params;
    const body = req.body as any; // Parsed by @fastify/formbody

    // Twilio sends 'From' and 'Body'
    if (body.From && body.Body) {
      console.log(`📩 [SMS] ${clientId} msg from ${body.From}`);
      
      await messageQueue.add('sms-msg', {
        clientId,
        platform: 'sms',
        from: body.From,
        text: body.Body
      });
    }

    // Return TwiML to prevent Twilio warnings (optional empty response)
    reply.type('text/xml').send('<Response></Response>');
  });

  // =========================================
  // 📧 EMAIL WEBHOOK (SendGrid/Mailgun)
  // URL: POST /:clientId/email
  // Payload: multipart/form-data
  // =========================================
  server.post<{ Params: { clientId: string } }>('/:clientId/email', async (req, reply) => {
    const { clientId } = req.params;
    const body = req.body as any; // Parsed by @fastify/multipart

    // Check handling for Multipart fields (SendGrid uses 'from', 'text', 'subject')
    // Note: If using @fastify/multipart with attachFieldsToBody: true, fields are values or objects
    
    // Extract typical Inbound Parse fields
    const from = body.from?.value || body.sender?.value || body.from;
    const text = body.text?.value || body['body-plain']?.value || body.text;
    const subject = body.subject?.value || body.subject;

    if (from && text) {
      console.log(`📩 [Email] ${clientId} msg from ${from}`);

      await messageQueue.add('email-msg', {
        clientId,
        platform: 'email',
        from: from,
        subject: subject || 'No Subject',
        text: text
      });
    }

    return { status: 'received' };
  });
}