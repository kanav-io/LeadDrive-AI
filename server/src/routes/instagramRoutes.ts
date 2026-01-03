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
      if (!shortLivedRes.ok) return reply.code(400).send({ error: shortLivedData.error_message });

      // 2. Exchange for Long-Lived Token
      const longLivedRes = await fetch(
        `https://graph.instagram.com/access_token?grant_type=ig_exchange_token&client_secret=${process.env.INSTAGRAM_APP_SECRET}&access_token=${shortLivedData.access_token}`
      );
      const longLivedData: any = await longLivedRes.json();
      const accessToken = longLivedData.access_token;

      // 3. Get Username
      const meRes = await fetch(`https://graph.instagram.com/v21.0/me?fields=username&access_token=${accessToken}`);
      const meData: any = await meRes.json();
      const username = meData.username;

      // 4. FIND THE BUSINESS ID (Strategy A + Strategy B)
      let businessId: string | null = null;

      // Strategy A: Business Discovery (Preferred)
      try {
        const discoveryRes = await fetch(
          `https://graph.instagram.com/v21.0/me?fields=business_discovery.username(${username}){id}&access_token=${accessToken}`
        );
        const discoveryData: any = await discoveryRes.json();
        if (discoveryData.business_discovery?.id) {
          businessId = discoveryData.business_discovery.id;
        }
      } catch (e) {
        console.log("Discovery failed, trying Media Fallback...");
      }

      // Strategy B: Media Fallback (If Discovery Failed)
      // We look at the latest post to see who 'owns' it.
      if (!businessId) {
        const mediaRes = await fetch(
          `https://graph.instagram.com/v21.0/me/media?fields=id,owner&limit=1&access_token=${accessToken}`
        );
        const mediaData: any = await mediaRes.json();
        
        if (mediaData.data && mediaData.data.length > 0) {
          businessId = mediaData.data[0].owner?.id; // This is the 1784... ID
        }
      }

      // 🚨 FINAL CHECK: If both failed, we cannot connect safely.
      if (!businessId) {
        return reply.code(400).send({ 
          error: "Could not resolve Business ID. Please ensure your account is a Business Account and HAS AT LEAST 1 POST." 
        });
      }

      // 5. Update Database with the Verified ID
      await (server as any).db.execute(sql`
        UPDATE clients 
        SET integrations = jsonb_set(
          COALESCE(integrations, '{}'::jsonb), 
          '{instagram}', 
          ${JSON.stringify({
            enabled: true,
            instagramId: businessId, // ✅ Confirmed 1784... ID
            username: username,
            accessToken: accessToken,
            connectedAt: new Date().toISOString()
          })}::jsonb, 
          true
        ) 
        WHERE id = ${clientId}
      `);

      // 6. Subscribe App to Webhooks
      await fetch(`https://graph.instagram.com/v21.0/${shortLivedData.user_id}/subscribed_apps`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          access_token: accessToken,
          subscribed_fields: ['messages', 'comments', 'story_mentions']
        })
      });

      return reply.send({ success: true, username });

    } catch (err: any) {
      server.log.error({ err }, "Instagram Auth Failed");
      return reply.code(500).send({ error: "Authentication Failed: " + (err.message || "Unknown Error") });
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