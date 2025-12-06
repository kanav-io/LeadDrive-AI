// src/routes/knowledgebase.ts
import { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { eq } from 'drizzle-orm';
import { clients } from '../db/schema';
import {
  CompanyDetailsSchema,
  ProductDetailsSchema,
  KnowledgebasePayload
} from '../schemas';

export type CompanyDetailsDto = z.infer<typeof CompanyDetailsSchema>;
export type ProductDetailsDto = z.infer<typeof ProductDetailsSchema>;
export type KnowledgebaseDto = z.infer<typeof KnowledgebasePayload>;

const kbPlugin: FastifyPluginAsync = async (server) => {
  // require authentication for all KB routes
  server.addHook('preHandler', server.authenticate);

  // helper to get current client's id from JWT payload (you sign { userId: client.id })
  function getClientId(req: any): number | null {
    const user = req.user as any;
    if (!user?.userId) return null;
    const n = Number(user.userId);
    return Number.isNaN(n) ? null : n;
  }

  // GET /  -> final: GET /api/client/knowledgebase
  server.get('/', async (req, reply) => {
    const clientId = getClientId(req);
    if (!clientId) return reply.code(401).send({ error: 'Unauthorized: no client associated' });

    try {
      const rows = await server.db
        .select({
          companyDetails: clients.companyDetails,
          productDetails: clients.productDetails
        })
        .from(clients)
        .where(eq(clients.id, clientId))
        .limit(1);

      if (!rows || rows.length === 0) {
        return reply.code(404).send({ error: 'Client not found' });
      }

      const client = rows[0];
      return reply.code(200).send({
        companyDetails: client.companyDetails ?? {},
        productDetails: client.productDetails ?? {}
      });
    } catch (err: unknown) {
      server.log.error({ err }, 'Failed to fetch knowledgebase');
      return reply.code(500).send({ error: 'Failed to fetch knowledgebase' });
    }
  });

  // PUT /  -> final: PUT /api/client/knowledgebase (full replace)
  server.put('/', async (req, reply) => {
    
    const clientId = getClientId(req);
    if (!clientId) return reply.code(401).send({ error: 'Unauthorized: no client associated' });
    
    const parsed = KnowledgebasePayload.safeParse(req.body);
    
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Invalid payload', details: parsed.error.format() });
    }
    
    const payload: KnowledgebaseDto = parsed.data;
    console.log(parsed.data)
    try {
      // ensure client exists
      const found = await server.db
        .select({ id: clients.id })
        .from(clients)
        .where(eq(clients.id, clientId))
        .limit(1);

      if (!found || found.length === 0) {
        return reply.code(404).send({ error: 'Client not found' });
      }

      // full replace
      await server.db
        .update(clients)
        .set({
          companyDetails: payload.companyDetails ?? {},
          productDetails: payload.productDetails ?? {}
        })
        .where(eq(clients.id, clientId));

      // read back and return canonical result
      const updated = await server.db
        .select({
          companyDetails: clients.companyDetails,
          productDetails: clients.productDetails
        })
        .from(clients)
        .where(eq(clients.id, clientId))
        .limit(1);

      const updatedClient = updated[0];

      return reply.code(200).send({
        companyDetails: updatedClient.companyDetails ?? {},
        productDetails: updatedClient.productDetails ?? {}
      });
    } catch (err: unknown) {
      server.log.error({ err }, 'Failed to update knowledgebase');
      return reply.code(500).send({ error: 'Failed to update knowledgebase' });
    }
  });
};

export default kbPlugin;
