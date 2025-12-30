import { FastifyPluginAsync } from 'fastify';
import { sql } from 'drizzle-orm';

const instagramRoutes: FastifyPluginAsync = async (server) => {
  server.addHook('preHandler', server.authenticate);

  server.post('/connect', async (req, reply) => {
    const clientId = Number((req.user as any).userId);
    const { code } = req.body as { code: string };

    if (!code) return reply.code(400).send({ error: "Missing Code" });

    try {
      const shortLivedRes = await fetch('https://api.instagram.com/oauth/access_token', {
        method: 'POST',
        body: new URLSearchParams({
          client_id: process.env.INSTAGRAM_APP_ID!,
          client_secret: process.env.INSTAGRAM_APP_SECRET!,
          grant_type: 'authorization_code',
          redirect_uri: process.env.INSTAGRAM_REDIRECT_URI!,
          code,
        }),
      });

      const shortLivedData: any = await shortLivedRes.json();
      if (!shortLivedRes.ok) return reply.code(400).send({ error: shortLivedData.error_message });

      const longLivedRes = await fetch(
        `https://graph.instagram.com/access_token?grant_type=ig_exchange_token&client_secret=${process.env.INSTAGRAM_APP_SECRET}&access_token=${shortLivedData.access_token}`
      );
      const longLivedData: any = await longLivedRes.json();

      const igProfileRes = await fetch(`https://graph.instagram.com/v24.0/me?fields=id,username&access_token=${longLivedData.access_token}`);
      const igData: any = await igProfileRes.json();

      await (server as any).db.execute(sql`
        UPDATE clients 
        SET integrations = jsonb_set(
          COALESCE(integrations, '{}'::jsonb), 
          '{instagram}', 
          ${JSON.stringify({
            enabled: true,
            instagramId: shortLivedData.user_id,
            username: igData.username,
            accessToken: longLivedData.access_token,
            connectedAt: new Date().toISOString()
          })}::jsonb, 
          true
        ) 
        WHERE id = ${clientId}
      `);

      await fetch(`https://graph.instagram.com/v24.0/${shortLivedData.user_id}/subscribed_apps`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          access_token: longLivedData.access_token,
          subscribed_fields: ['messages', 'comments', 'story_mentions']
        })
      });

      return reply.send({ success: true, username: igData.username });
    } catch (err) {
      server.log.error({ err }, "Authentication Failed");
      return reply.code(500).send({ error: "Authentication Failed" });
    }
  });

  server.delete('/disconnect', async (req, reply) => {
    try {
      const clientId = Number((req.user as any).userId);
      
      const [client]: any = await (server as any).db.execute(sql`
        SELECT integrations->'instagram'->>'accessToken' as token 
        FROM clients WHERE id = ${clientId}
      `);

      if (client?.token) {
        try {
          await fetch(`https://graph.instagram.com/v24.0/me/permissions?access_token=${client.token}`, {
            method: 'DELETE'
          });
        } catch (metaError) {
          server.log.error({ err: metaError }, "Meta revocation failed");
        }
      }

      await (server as any).db.execute(sql`
        UPDATE clients 
        SET integrations = integrations - 'instagram' 
        WHERE id = ${clientId}
      `);

      return reply.send({ success: true });
    } catch (err) {
      server.log.error({ err }, "Disconnection Failed");
      return reply.code(500).send({ error: "Disconnection Failed" });
    }
  });
};

export default instagramRoutes;