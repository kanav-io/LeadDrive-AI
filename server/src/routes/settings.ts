import { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcrypt';
import { clients } from '../db/schema';
import { SettingsPayload } from '../schemas';

const settingsRoutes: FastifyPluginAsync = async (server) => {
  server.addHook('preHandler', server.authenticate);

  function getClientId(req: any): number | null {
    const user = req.user as any;
    if (!user?.userId) return null;
    const n = Number(user.userId);
    return Number.isNaN(n) ? null : n;
  }

  // --- NEW ROUTE: Fetch Credits Only ---
  server.get('/credits', async (req, reply) => {
    const clientId = getClientId(req);
    if (!clientId) return reply.code(401).send({ error: 'Unauthorized' });

    try {
      const [client] = await server.db
        .select({ credits: clients.credits })
        .from(clients)
        .where(eq(clients.id, clientId))
        .limit(1);

      if (!client) return reply.code(404).send({ error: 'Client not found' });

      return reply.code(200).send({ credits: client.credits ?? 0 });
    } catch (err) {
      server.log.error(err);
      return reply.code(500).send({ error: 'Internal Server Error' });
    }
  });

  // --- GET: Fetch Persona & Profile (Unchanged) ---
  server.get('/', async (req, reply) => {
    const clientId = getClientId(req);
    if (!clientId) return reply.code(401).send({ error: 'Unauthorized' });

    try {
      const [client] = await server.db
        .select({
          agentConfig: clients.agentConfig,
          profile: clients.profile
        })
        .from(clients)
        .where(eq(clients.id, clientId))
        .limit(1);

      if (!client) return reply.code(404).send({ error: 'Client not found' });

      return reply.code(200).send({
        agentConfig: client.agentConfig ?? {},
        profile: client.profile ?? {}
      });
    } catch (err) {
      server.log.error(err);
      return reply.code(500).send({ error: 'Internal Server Error' });
    }
  });

  // --- PUT: Update Persona or Profile  ---
  server.put('/', async (req, reply) => {
    const clientId = getClientId(req);
    if (!clientId) return reply.code(401).send({ error: 'Unauthorized' });

    const parsed = SettingsPayload.partial().safeParse(req.body);
    if (!parsed.success) {
      return reply.code(400).send({ 
        error: 'Validation Error', 
        details: parsed.error.format() 
      });
    }

    const existingClient = await server.db.select()
        .from(clients)
        .where(eq(clients.id, clientId))
        .limit(1);

    if (!existingClient.length) {
        return reply.code(404).send({ error: 'Client not found' });
    }

    const currentProfile = existingClient[0].profile || {};
    const currentAgentConfig = existingClient[0].agentConfig || {};

    const updateData: any = {};

    if (parsed.data.profile) {
        updateData.profile = { 
            ...currentProfile,
            ...parsed.data.profile
        };
    }

    if (parsed.data.agentConfig) {
        updateData.agentConfig = {
            ...currentAgentConfig,
            ...parsed.data.agentConfig
        };
    }

    if (Object.keys(updateData).length === 0) return reply.code(400).send({ error: 'No data provided' });

    try {
      await server.db.update(clients)
        .set(updateData)
        .where(eq(clients.id, clientId));
        
      return reply.code(200).send({ message: 'Settings updated successfully' });
    } catch (err) {
      req.log.error(err);
      return reply.code(500).send({ error: 'Update failed' });
    }
});

  // --- POST: Separate Route for Password Override (Unchanged) ---
  server.post('/password', async (req, reply) => {
    const clientId = getClientId(req);
    if (!clientId) return reply.code(401).send({ error: 'Unauthorized' });

    const { security } = req.body as any;
    const { currentPassword, newPassword } = security || {};

    if (!currentPassword) {
      return reply.code(400).send({ details: { security: { currentPassword: { _errors: ["Current key required"] } } } });
    }
    if (!newPassword || newPassword.length < 8) {
      return reply.code(400).send({ details: { security: { newPassword: { _errors: ["New key too short, min 8 char"] } } } });
    }

    try {
      const [user] = await server.db
        .select({ passwordHash: clients.passwordHash })
        .from(clients)
        .where(eq(clients.id, clientId))
        .limit(1);

      if (!user) return reply.code(404).send({ error: 'User not found' });

      const match = await bcrypt.compare(currentPassword, user.passwordHash);
      if (!match) {
        return reply.code(400).send({ 
          details: { security: { currentPassword: { _errors: ["Wrong password"] } } } 
        });
      }

      const newHash = await bcrypt.hash(newPassword, 10);
      await server.db.update(clients).set({ passwordHash: newHash }).where(eq(clients.id, clientId));

      return reply.send({ success: true, message: 'Password updated successfully' });

    } catch (err) {
      server.log.error(err);
      return reply.code(500).send({ error: 'Internal Server Error' });
    }
  });
};

export default settingsRoutes;