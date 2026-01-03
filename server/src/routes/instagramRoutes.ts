import { FastifyPluginAsync } from 'fastify';
import { sql } from 'drizzle-orm';

const instagramRoutes: FastifyPluginAsync = async (server) => {
  server.addHook('preHandler', server.authenticate);

  server.post('/connect', async (req, reply) => {
    const clientId = Number((req.user as any).userId);
    const { code } = req.body as { code: string };

    if (!code) return reply.code(400).send({ error: "Missing Code" });

    try {
      // 1. Exchange Code for Short-Lived Token (Instagram API)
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

      // 2. Exchange for Long-Lived Token (Instagram Graph API)
      const longLivedRes = await fetch(
        `https://graph.instagram.com/access_token?grant_type=ig_exchange_token&client_secret=${process.env.INSTAGRAM_APP_SECRET}&access_token=${shortLivedData.access_token}`
      );
      const longLivedData: any = await longLivedRes.json();
      const accessToken = longLivedData.access_token;

      // 3. THE FIX: Fetch 'instagram_business_account' explicitly
      // This tells Instagram: "Give me the Business ID (1784...), not just the User ID (334...)"
      const igProfileRes = await fetch(
        `https://graph.instagram.com/v21.0/me?fields=id,username,account_type,instagram_business_account&access_token=${accessToken}`
      );
      const igData: any = await igProfileRes.json();

      // 4. Validate Business Account
      // If this is missing, the user is likely a Personal Account, which won't work with Webhooks.
      if (!igData.instagram_business_account) {
        return reply.code(400).send({ 
          error: "No Business Account found. Please switch your Instagram to 'Business' or 'Creator' in settings." 
        });
      }

      // 5. Use the Business ID (1784...) for the Database
      const businessId = igData.instagram_business_account.id;

      await (server as any).db.execute(sql`
        UPDATE clients 
        SET integrations = jsonb_set(
          COALESCE(integrations, '{}'::jsonb), 
          '{instagram}', 
          ${JSON.stringify({
            enabled: true,
            instagramId: businessId, // ✅ SAVING THE CORRECT 1784... ID
            username: igData.username,
            accessToken: accessToken,
            connectedAt: new Date().toISOString()
          })}::jsonb, 
          true
        ) 
        WHERE id = ${clientId}
      `);

      // 6. Subscribe using the Business ID
      await fetch(`https://graph.instagram.com/v21.0/${businessId}/subscribed_apps`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          access_token: accessToken,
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
          // Revoke permissions
          await fetch(`https://graph.instagram.com/v21.0/me/permissions?access_token=${client.token}`, {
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