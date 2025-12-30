import { FastifyPluginAsync } from 'fastify';
import { eq, sql } from 'drizzle-orm';
import { clients } from '../db/schema';

const telegramRoutes: FastifyPluginAsync = async (server) => {
  server.addHook('preHandler', server.authenticate);

  function getClientId(req: any): number {
    return Number((req.user as any).userId);
  }

  server.post('/verify', async (req, reply) => {
    const clientId = getClientId(req);
    const { token } = req.body as { token: string };

    try {
      const res = await fetch(`https://api.telegram.org/bot${token}/getMe`);
      const data: any = await res.json();
      
      if (!res.ok || !data.ok) {
        return reply.code(400).send({ error: "Invalid Token" });
      }

      const bot = data.result;
      const webhookUrl = `${process.env.BACKEND_URL}/api/webhooks/${clientId}/telegram`; 
      
      const webhookRes = await fetch(`https://api.telegram.org/bot${token}/setWebhook`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: webhookUrl })
      });
      
      const webhookData: any = await webhookRes.json();

      if (!webhookData.ok) {
        server.log.error(`Telegram Webhook Failed: ${webhookData.description}`);
        return reply.code(502).send({ error: `Telegram refused webhook: ${webhookData.description}` });
      }

      await (server as any).db.execute(sql`
        UPDATE clients SET integrations = jsonb_set(COALESCE(integrations, '{}'::jsonb), '{telegram}', ${JSON.stringify({
          enabled: true, 
          botToken: token, 
          botUsername: `@${bot.username}`, 
          botName: bot.first_name
        })}::jsonb, true) WHERE id = ${clientId}
      `);

      return reply.send({ 
        success: true, 
        botDetails: { username: bot.username, name: bot.first_name } 
      });

    } catch (err) { 
      server.log.error(err);
      return reply.code(500).send({ error: "Internal Error" }); 
    }
  });

  server.delete('/disconnect', async (req, reply) => {
    const clientId = getClientId(req);
    try {
      const rows = await server.db.select({ integrations: clients.integrations }).from(clients).where(eq(clients.id, clientId)).limit(1);
      const token = (rows[0]?.integrations as any)?.telegram?.botToken;
      
      if (token) {
        await fetch(`https://api.telegram.org/bot${token}/deleteWebhook`).catch(() => {});
      }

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