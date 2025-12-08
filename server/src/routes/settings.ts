import { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { eq } from 'drizzle-orm';
import { clients } from '../db/schema';
import { SettingsPayload } from '../schemas';

export type SettingsDto = z.infer<typeof SettingsPayload>;

const settingsRoutes: FastifyPluginAsync = async (server) => {
  server.addHook('preHandler', server.authenticate);

  function getClientId(req: any): number | null {
    const user = req.user as any;
    if (!user?.userId) return null;
    const n = Number(user.userId);
    return Number.isNaN(n) ? null : n;
  }

  // GET /api/client/settings
  server.get('/', async (req, reply) => {
    const clientId = getClientId(req);
    if (!clientId) return reply.code(401).send({ error: 'Unauthorized' });

    try {
      const rows = await server.db
        .select({
          agentConfig: clients.agentConfig,
          integrations: clients.integrations,
          profile: clients.profile
        })
        .from(clients)
        .where(eq(clients.id, clientId))
        .limit(1);

      if (!rows || rows.length === 0) {
        return reply.code(404).send({ error: 'Client not found' });
      }

      const client = rows[0];

      // CLEANER: Just return the objects (or empty objects if null)
      return reply.code(200).send({
        agentConfig: client.agentConfig ?? {},
        integrations: client.integrations ?? {},
        profile: client.profile ?? {} 
      });

    } catch (err: unknown) {
      server.log.error({ err }, 'Failed to fetch settings');
      return reply.code(500).send({ error: 'Failed to fetch settings' });
    }
  });

  // PUT /api/client/settings
  server.put('/', async (req, reply) => {
    const clientId = getClientId(req);
    if (!clientId) return reply.code(401).send({ error: 'Unauthorized' });

    const parsed = SettingsPayload.safeParse(req.body);

    if (!parsed.success) {
      console.log(JSON.stringify(parsed.error.format(), null, 2));
      console.log("📥 Received Body:", JSON.stringify(req.body, null, 2));
      return reply.code(400).send({ error: 'Invalid payload', details: parsed.error.format() });
    }

    const payload: SettingsDto = parsed.data;

    try {
      // 1. Update Database
      await server.db
        .update(clients)
        .set({
          agentConfig: payload.agentConfig,
          integrations: payload.integrations,
          profile: payload.profile 
        })
        .where(eq(clients.id, clientId));

      // 2. Return exactly what we saved (Echo back the payload)
      // This is faster than reading from DB again
      return reply.code(200).send({
        agentConfig: payload.agentConfig,
        integrations: payload.integrations,
        profile: payload.profile
      });

    } catch (err: unknown) {
      server.log.error({ err }, 'Failed to update settings');
      return reply.code(500).send({ error: 'Failed to update settings' });
    }
  });
};

export default settingsRoutes;