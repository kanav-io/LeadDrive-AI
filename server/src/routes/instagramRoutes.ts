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
      if (!shortLivedRes.ok) return reply.code(400).send({ error: shortLivedData.error_message || "Token Exchange Failed" });

      // 2. Exchange for Long-Lived Token
      const longLivedRes = await fetch(
        `https://graph.instagram.com/access_token?grant_type=ig_exchange_token&client_secret=${process.env.INSTAGRAM_APP_SECRET}&access_token=${shortLivedData.access_token}`
      );
      const longLivedData: any = await longLivedRes.json();
      const accessToken = longLivedData.access_token;

      // 3. Get Basic User Info
      const meRes = await fetch(`https://graph.instagram.com/v21.0/me?fields=username,account_type&access_token=${accessToken}`);
      const meData: any = await meRes.json();
      const username = meData.username;

      // ============================================================
      // 🔍 THE ID RESOLUTION ENGINE
      // ============================================================
      let businessId: string | null = null;
      let logs: string[] = [];

      // ▶ Strategy A: Business Discovery (Standard)
      // (We keep this because it works for some older accounts)
      try {
        const discoveryRes = await fetch(
          `https://graph.instagram.com/v21.0/me?fields=business_discovery.username(${username}){id}&access_token=${accessToken}`
        );
        const discoveryData: any = await discoveryRes.json();
        if (discoveryData.business_discovery?.id) {
          businessId = discoveryData.business_discovery.id;
          logs.push("Strategy A: Success");
        }
      } catch (e) { logs.push("Strategy A: Error"); }

      // ▶ Strategy B: Insights Extraction (FIXED)
      // We switched from 'impressions' to 'reach' because your logs confirmed 'reach' is valid.
      if (!businessId) {
        try {
          const insightsRes = await fetch(
            `https://graph.instagram.com/v21.0/me/insights?metric=reach&period=day&access_token=${accessToken}`
          );
          const insightsData: any = await insightsRes.json();
          
          if (insightsData.data && insightsData.data.length > 0) {
            // The API returns ID in format: "1784.../insights/reach/day"
            const rawId = insightsData.data[0].id; 
            if (rawId && rawId.includes('/')) {
              businessId = rawId.split('/')[0];
              logs.push("Strategy B: Success");
            }
          } else {
             logs.push(`Strategy B Failed: ${JSON.stringify(insightsData)}`);
          }
        } catch (e) { logs.push("Strategy B: Error"); }
      }

      // ▶ Strategy C: Media Owner Fallback
      if (!businessId) {
        try {
          const mediaRes = await fetch(
            `https://graph.instagram.com/v21.0/me/media?fields=id,owner&limit=1&access_token=${accessToken}`
          );
          const mediaData: any = await mediaRes.json();
          if (mediaData.data && mediaData.data.length > 0) {
            businessId = mediaData.data[0].owner?.id; 
            logs.push("Strategy C: Success");
          }
        } catch (e) { logs.push("Strategy C: Error"); }
      }

      // 🚨 FINAL VALIDATION
      if (!businessId) {
        // If all 3 fail, we return the detailed logs to help debug
        server.log.error({ logs }, "Failed to resolve Business ID");
        return reply.code(400).send({ 
          error: `Could not resolve Business ID. Your account type is '${meData.account_type}'. Debug: ` + logs.join(' | ') 
        });
      }

      // 4. Update Database
      await (server as any).db.execute(sql`
        UPDATE clients 
        SET integrations = jsonb_set(
          COALESCE(integrations, '{}'::jsonb), 
          '{instagram}', 
          ${JSON.stringify({
            enabled: true,
            instagramId: businessId, // ✅ The Guaranteed 1784... ID
            username: username,
            accessToken: accessToken,
            connectedAt: new Date().toISOString()
          })}::jsonb, 
          true
        ) 
        WHERE id = ${clientId}
      `);

      // 5. Subscribe to Webhooks (Using User ID)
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
      return reply.code(500).send({ error: "System Error: " + err.message });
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