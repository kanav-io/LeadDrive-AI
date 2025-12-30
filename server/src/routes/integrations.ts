import { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { eq } from 'drizzle-orm';
import { clients } from '../db/schema';
import { IntegrationsSchema } from '../schemas'; 

import telegramRoutes from './telegramRoutes';
import instagramRoutes from './instagramRoutes';

export type IntegrationsDto = z.infer<typeof IntegrationsSchema>;

const integrationsRoutes: FastifyPluginAsync = async (server) => {
  // Require authentication for all Integration routes
  await server.register(telegramRoutes, { prefix: '/telegram' });
  await server.register(instagramRoutes, { prefix: '/instagram' });

  server.addHook('preHandler', server.authenticate);

  // Helper to get current client's id from JWT payload
  function getClientId(req: any): number | null {
    const user = req.user as any;
    if (!user?.userId) return null;
    const n = Number(user.userId);
    return Number.isNaN(n) ? null : n;
  }

  /**
   * GET /api/client/integrations
   * Purpose: Fetch the entire integrations JSONB object (Telegram, WhatsApp, etc.)
   */
  server.get('/', async (req, reply) => {
    const clientId = getClientId(req);
    if (!clientId) return reply.code(401).send({ error: 'Unauthorized: no client associated' });

    try {
      const rows = await server.db
        .select({
          integrations: clients.integrations
        })
        .from(clients)
        .where(eq(clients.id, clientId))
        .limit(1);

      if (!rows || rows.length === 0) {
        return reply.code(404).send({ error: 'Client not found' });
      }

      const client = rows[0];
      
      // Return the whole object (or empty object if null)
      return reply.code(200).send(client.integrations ?? {});
      
    } catch (err: unknown) {
      server.log.error({ err }, 'Failed to fetch integrations');
      return reply.code(500).send({ error: 'Failed to fetch integrations' });
    }
  });

  /**
   * PUT /api/client/integrations
   * Purpose: Full replace of the integrations JSONB object.
   * This is used for global updates or state synchronization.
   */
  server.put('/', async (req, reply) => {
    const clientId = getClientId(req);
    if (!clientId) return reply.code(401).send({ error: 'Unauthorized: no client associated' });
    
    // Validate the incoming JSON against your central Integrations schema
    const parsed = IntegrationsSchema.safeParse(req.body);
    
    if (!parsed.success) {
      return reply.code(400).send({ 
        error: 'Invalid integrations payload', 
        details: parsed.error.format() 
      });
    }
    
    const payload: IntegrationsDto = parsed.data;

    try {
      // Ensure client exists before updating
      const found = await server.db
        .select({ id: clients.id })
        .from(clients)
        .where(eq(clients.id, clientId))
        .limit(1);

      if (!found || found.length === 0) {
        return reply.code(404).send({ error: 'Client not found' });
      }

      // Perform the full replace of the integrations column
      await server.db
        .update(clients)
        .set({
          integrations: payload ?? {}
        })
        .where(eq(clients.id, clientId));

      // Read back the canonical result from the DB
      const updated = await server.db
        .select({
          integrations: clients.integrations
        })
        .from(clients)
        .where(eq(clients.id, clientId))
        .limit(1);

      return reply.code(200).send(updated[0].integrations ?? {});

    } catch (err: unknown) {
      server.log.error({ err }, 'Failed to update integrations');
      return reply.code(500).send({ error: 'Failed to update integrations' });
    }
  });
};

export default integrationsRoutes;