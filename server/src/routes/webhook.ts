import { FastifyInstance } from 'fastify';
import { sql } from 'drizzle-orm';
import { messageQueue } from '../lib/queue';

interface MetaQuery {
  'hub.mode'?: string;
  'hub.verify_token'?: string;
  'hub.challenge'?: string;
}

export default async function webhookRoutes(server: FastifyInstance) {
  server.log.info("🔌 Webhook Routes Plugin Loaded");

  // =========================================
  // 🔵 TELEGRAM WEBHOOK (Per Client)
  // =========================================
  // Route: /api/webhooks/:clientId/telegram
  server.post<{ Params: { clientId: string } }>('/:clientId/telegram', async (req, reply) => {
    const { clientId } = req.params;
    const body = req.body as any;
    const message = body.message || body.edited_message;

    if (message?.text) {
      // Extract User Info for the DB 'lead_name' column
      const meta = {
        messageId: message.message_id,
        username: message.from?.username,       
        firstName: message.from?.first_name,    
        lastName: message.from?.last_name       
      };

      await messageQueue.add('telegram-msg', {
        clientId,
        platform: 'telegram',
        from: String(message.chat.id),
        text: message.text,
        metadata: meta 
      }, { 
        // 🛡️ Idempotency: Prevents duplicate replies if Telegram retries
        jobId: `tg-${message.message_id}` 
      }); 
    }
    
    return reply.code(200).send({ status: 'ok' });
  });

  // =========================================
  // 📸 INSTAGRAM WEBHOOK
  // =========================================
  
  // Verification Endpoint
  server.get<{ Querystring: MetaQuery }>('/instagram', async (req, reply) => {
    const { 'hub.mode': mode, 'hub.verify_token': token, 'hub.challenge': challenge } = req.query;
    
    if (mode === 'subscribe' && token === process.env.INSTAGRAM_VERIFY_TOKEN) {
      return reply.code(200).header('Content-Type', 'text/plain').send(challenge);
    }
    return reply.code(403).send('Forbidden');
  });

  // Event Receiver
  server.post('/instagram', async (req, reply) => {
    const body = req.body as any;

    console.log("🔥 RAW WEBHOOK DATA:", JSON.stringify(body, null, 2));
    
    if (body.object !== 'instagram') return reply.code(404).send();

    const entries = body.entry || [];

    for (const entry of entries) {
      const instagramId = entry.id;

      // Optimize: Stop looking after finding 1 match
      const [client]: any = await (server as any).db.execute(sql`
        SELECT id FROM clients 
        WHERE integrations->'instagram'->>'instagramId' = ${instagramId}
        LIMIT 1
      `);

      if (!client) {
        // Log warning but don't crash
        server.log.warn(`No client found for Instagram ID: ${instagramId}`);
        continue;
      }
      
      const clientId = String(client.id);
      const messagingEvents = entry.messaging || [];
      const changes = entry.changes || [];

      // 1. Messaging Events
      for (const event of messagingEvents) {
        if (event.message?.is_echo) continue;

        const baseData = {
          clientId,
          platform: 'instagram',
          from: event.sender.id,
          // Instagram doesn't send names in webhooks, so we pass minimal metadata
          metadata: { mid: event.message?.mid || event.postback?.mid, instagramId }
        };

        if (event.message?.text) {
          await messageQueue.add('instagram-msg', {
            ...baseData,
            text: event.message.quick_reply?.payload || event.message.text
          }, { jobId: event.message.mid });
        } else if (event.postback) {
          await messageQueue.add('instagram-msg', {
            ...baseData,
            text: event.postback.title,
            metadata: { ...baseData.metadata, payload: event.postback.payload, type: 'postback' }
          }, { jobId: event.postback.mid });
        } else if (event.message?.attachments) {
          for (const attachment of event.message.attachments) {
            if (attachment.type === 'story_mention') {
              await messageQueue.add('instagram-msg', {
                ...baseData,
                text: "[Story Mentioned You]",
                metadata: { ...baseData.metadata, url: attachment.payload.url, type: 'story_mention' }
              }, { jobId: event.message.mid });
            }
          }
        }
      }

      // 2. Comments
      for (const change of changes) {
        if (change.field === 'comments' && change.value?.from?.id !== instagramId) {
          await messageQueue.add('instagram-comment', {
            clientId,
            platform: 'instagram',
            from: change.value.from.id,
            text: change.value.text,
            metadata: { comment_id: change.value.id, instagramId }
          }, { jobId: change.value.id });
        }
      }
    }

    return reply.code(200).send('EVENT_RECEIVED');
  });
}