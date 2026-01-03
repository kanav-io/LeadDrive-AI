import { FastifyPluginAsync } from 'fastify';
import { sql } from 'drizzle-orm';

const instagramRoutes: FastifyPluginAsync = async (server) => {
  server.addHook('preHandler', server.authenticate);

  server.post('/connect', async (req, reply) => {
    const clientId = Number((req.user as any).userId);
    const { code } = req.body as { code: string };

    if (!code) return reply.code(400).send({ error: "Missing Code" });

    try {
      // 1. Exchange Code for Short-Lived Token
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
      if (!shortLivedRes.ok) return reply.code(400).send({ error: shortLivedData.error_message || "Token exchange failed" });

      // 2. Exchange for Long-Lived Token
      const longLivedRes = await fetch(
        `https://graph.instagram.com/access_token?grant_type=ig_exchange_token&client_secret=${process.env.INSTAGRAM_APP_SECRET}&access_token=${shortLivedData.access_token}`
      );
      const longLivedData: any = await longLivedRes.json();
      const accessToken = longLivedData.access_token;

      // 3. Get Username
      const meRes = await fetch(`https://graph.instagram.com/v21.0/me?fields=username&access_token=${accessToken}`);
      const meData: any = await meRes.json();
      
      if (!meData.username) throw new Error("Could not retrieve username");

      // 4. Perform Business Discovery to find the real Business ID (1784...)
      // NOTE: This requires 'instagram_manage_insights' scope!
      const discoveryRes = await fetch(
        `https://graph.instagram.com/v21.0/me?fields=business_discovery.username(${meData.username}){id,username,profile_picture_url}&access_token=${accessToken}`
      );
      const discoveryData: any = await discoveryRes.json();

      // 🚨 CRITICAL CHECK: If this fails, we STOP. We do not save the wrong ID.
      if (discoveryData.error) {
        server.log.error({ instagramError: discoveryData.error }, "Business Discovery Failed");
        return reply.code(400).send({ 
          error: "Could not resolve Business ID. Ensure you granted 'Insights' permissions and your account is a Business Account." 
        });
      }

      const businessId = discoveryData.business_discovery?.id;
      if (!businessId) {
         return reply.code(400).send({ error: "Account is not recognized as a Business. Please switch to Professional Account." });
      }

      // 5. Save the CORRECT Business ID (1784...)
      await (server as any).db.execute(sql`
        UPDATE clients 
        SET integrations = jsonb_set(
          COALESCE(integrations, '{}'::jsonb), 
          '{instagram}', 
          ${JSON.stringify({
            enabled: true,
            instagramId: businessId, // ✅ Confirmed 1784...
            username: meData.username,
            accessToken: accessToken,
            connectedAt: new Date().toISOString()
          })}::jsonb, 
          true
        ) 
        WHERE id = ${clientId}
      `);

      // 6. Subscribe App (Using User ID for subscription endpoint is correct)
      await fetch(`https://graph.instagram.com/v21.0/${shortLivedData.user_id}/subscribed_apps`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          access_token: accessToken,
          subscribed_fields: ['messages', 'comments', 'story_mentions']
        })
      });

      return reply.send({ success: true, username: meData.username });

    } catch (err: any) {
      server.log.error({ err }, "Instagram Auth Failed");
      return reply.code(500).send({ error: "Setup Failed. Please try again." });
    }
  });

  server.delete('/disconnect', async (req, reply) => {
    try {
      const clientId = Number((req.user as any).userId);
      const [client]: any = await (server as any).db.execute(sql`SELECT integrations->'instagram'->>'accessToken' as token FROM clients WHERE id = ${clientId}`);

      if (client?.token) {
        try {
          await fetch(`https://graph.instagram.com/v21.0/me/permissions?access_token=${client.token}`, { method: 'DELETE' });
        } catch (e) { /* ignore */ }
      }

      await (server as any).db.execute(sql`UPDATE clients SET integrations = integrations - 'instagram' WHERE id = ${clientId}`);
      return reply.send({ success: true });
    } catch (err) {
      return reply.code(500).send({ error: "Disconnection Failed" });
    }
  });
};

export default instagramRoutes;