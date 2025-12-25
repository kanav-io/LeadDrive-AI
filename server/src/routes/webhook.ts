import { FastifyInstance } from 'fastify';
import { messageQueue } from '../lib/queue';

export default async function webhookRoutes(server: FastifyInstance) {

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
    
    // In production, ensure META_VERIFY_TOKEN is set in your .env
    if (mode === 'subscribe' && token === process.env.META_VERIFY_TOKEN) {
      return reply.code(200).send(challenge);
    }
    return reply.code(403).send('Forbidden');
  };

  // Verification Routes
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
    
    // Instagram messaging payload structure
    const messaging = body.entry?.[0]?.messaging?.[0];

    if (messaging?.message?.text) {
      console.log(`📩 [Instagram] ${clientId} msg from ${messaging.sender.id}`);
      await messageQueue.add('instagram-msg', {
        clientId,
        platform: 'instagram',
        from: messaging.sender.id, // IGSID (Instagram Scoped ID)
        text: messaging.message.text
      });
    }
    return { status: 'received' };
  });
}