import { FastifyPluginAsync } from 'fastify';
import { eq, sql } from 'drizzle-orm';
import { clients } from '../db/schema';

const telegramRoutes: FastifyPluginAsync = async (server) => {
  server.addHook('preHandler', server.authenticate);

  function getClientId(req: any): number {
    return Number((req.user as any).userId);
  }

  // POST /verify - Connects the bot
  server.post('/verify', async (req, reply) => {
    const clientId = getClientId(req);
    const { token } = req.body as { token: string };

    try {
      // 1. Verify Token with Telegram
      const res = await fetch(`https://api.telegram.org/bot${token}/getMe`);
      const data: any = await res.json();
      
      if (!res.ok || !data.ok) return reply.code(400).send({ error: "Invalid Token" });

      const bot = data.result;

      // 2. Save to DB
      await (server as any).db.execute(sql`
        UPDATE clients SET integrations = jsonb_set(COALESCE(integrations, '{}'::jsonb), '{telegram}', ${JSON.stringify({
          enabled: true, 
          botToken: token, 
          botUsername: `@${bot.username}`, 
          botName: bot.first_name
        })}::jsonb, true) WHERE id = ${clientId}
      `);

      // 3. Register Webhook (FIXED URL STRUCTURE)
      // Must match: /:clientId/telegram defined in webhook.ts
      const webhookUrl = `${process.env.BACKEND_URL}/api/webhooks/${clientId}/telegram`; 
      
      await fetch(`https://api.telegram.org/bot${token}/setWebhook?url=${webhookUrl}`);

      return reply.send({ success: true, botDetails: { username: bot.username, name: bot.first_name } });
    } catch (err) { 
      console.error(err);
      return reply.code(500).send({ error: "Internal Error" }); 
    }
  });

  // DELETE /disconnect - Removes the bot
  server.delete('/disconnect', async (req, reply) => {
    const clientId = getClientId(req);
    try {
      // 1. Get existing token to delete webhook
      const rows = await server.db.select({ integrations: clients.integrations }).from(clients).where(eq(clients.id, clientId)).limit(1);
      const token = (rows[0]?.integrations as any)?.telegram?.botToken;
      
      if (token) {
        // Tell Telegram to stop sending messages
        await fetch(`https://api.telegram.org/bot${token}/deleteWebhook`).catch(() => {});
      }

      // 2. Remove from DB
      await (server as any).db.execute(sql`
        UPDATE clients SET integrations = COALESCE(integrations, '{}'::jsonb) - 'telegram' WHERE id = ${clientId}
      `);
      
      return reply.send({ success: true });
    } catch (err) { 
      return reply.code(500).send({ error: "Disconnect failed" }); 
    }
  });
};

export default telegramRoutes;