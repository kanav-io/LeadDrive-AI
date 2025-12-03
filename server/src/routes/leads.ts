import { FastifyPluginAsync } from 'fastify';
import { LeadCreateSchema, LeadUpdateSchema } from '../schemas';
import { sql } from 'drizzle-orm';

function getDb(server: any) {
  return server?.db ?? null;
}

const leadsRoutes: FastifyPluginAsync = async (server) => {
  const db = getDb(server);
  if (!db) {
    server.log.error('DB instance not found on server');
    throw new Error('DB client not initialized');
  }

  // helper to normalize metadata (serialize plain objects to JSON string)
  const normalizeMetadata = (m: any) => {
    if (m === null || m === undefined) return null;
    // If it's already a string, try to parse to ensure it's valid JSON; if parse fails keep string.
    if (typeof m === 'string') {
      try { JSON.parse(m); return m; } catch { return m; }
    }
    // Otherwise stringify the object/array/primitive
    return JSON.stringify(m);
  };

  // create lead
  server.post(
    '/',
    { preHandler: (server as any).authenticate },
    async (req: any, reply) => {
      const parsed = LeadCreateSchema.safeParse(req.body);
      if (!parsed.success) return reply.status(400).send({ error: parsed.error.errors });

      const { name, email, phone, metadata } = parsed.data;
      const clientId = req.user?.userId ?? null;
      if (!clientId) return reply.status(401).send({ error: 'Unauthorized' });

      const safeMetadata = normalizeMetadata(metadata);

      try {
        const inserted = await db.execute(sql`
          INSERT INTO leads (client_id, name, email, phone, metadata)
          VALUES (${clientId}, ${name ?? null}, ${email ?? null}, ${phone ?? null}, ${safeMetadata ?? null})
          RETURNING *;
        `);
        return reply.status(201).send(inserted?.[0] ?? null);
      } catch (err: any) {
        server.log.error('Failed to create lead:', err && err.stack ? err.stack : err);
        return reply.status(500).send({ error: 'Failed to create lead', detail: err?.message ?? String(err) });
      }
    }
  );

  // list leads
  server.get('/', { preHandler: (server as any).authenticate }, async (req: any, reply) => {
    const clientId = req.user?.userId;
    if (!clientId) return reply.status(401).send({ error: 'Unauthorized' });

    try {
      const rows = await db.execute(sql`SELECT * FROM leads WHERE client_id = ${clientId} ORDER BY created_at DESC LIMIT 500;`);
      return reply.send(rows);
    } catch (err: any) {
      server.log.error('Failed to list leads:', err && err.stack ? err.stack : err);
      return reply.status(500).send({ error: 'Failed to list leads', detail: err?.message ?? String(err) });
    }
  });

  // get lead
  server.get('/:id', { preHandler: (server as any).authenticate }, async (req: any, reply) => {
    const id = Number(req.params.id);
    const clientId = req.user?.userId;
    try {
      const rows = await db.execute(sql`SELECT * FROM leads WHERE id = ${id} AND client_id = ${clientId} LIMIT 1;`);
      if (!rows || !rows.length) return reply.status(404).send({ error: 'Not found' });
      return reply.send(rows[0]);
    } catch (err: any) {
      server.log.error('Failed to get lead:', err && err.stack ? err.stack : err);
      return reply.status(500).send({ error: 'Failed to get lead', detail: err?.message ?? String(err) });
    }
  });

  // update lead (partial)
  server.put('/:id', { preHandler: (server as any).authenticate }, async (req: any, reply) => {
    const id = Number(req.params.id);
    const clientId = req.user?.userId;
    const parsed = LeadUpdateSchema.safeParse(req.body);
    if (!parsed.success) return reply.status(400).send({ error: parsed.error.errors });
    const updates = parsed.data;

    const allowedKeys = ['status','name','email','phone','metadata'];
    const keys = Object.keys(updates).filter(k => allowedKeys.includes(k));
    if (!keys.length) {
      const rows = await db.execute(sql`SELECT * FROM leads WHERE id = ${id} AND client_id = ${clientId} LIMIT 1;`);
      return reply.send(rows[0] ?? null);
    }

    try {
      // Execute per-field updates (safe, parameterized). Serialize metadata if present.
      for (const k of keys) {
        let val = (updates as any)[k];
        if (k === 'metadata') val = normalizeMetadata(val);
        // if sqlite/drizzle version doesn't support sql.raw for identifier, handle via explicit mapping
        if (['status','name','email','phone','metadata'].includes(k)) {
          await db.execute(sql`UPDATE leads SET ${sql.raw(k)} = ${val} WHERE id = ${id} AND client_id = ${clientId};`);
        } else {
          throw new Error('Invalid column');
        }
      }
      const rows = await db.execute(sql`SELECT * FROM leads WHERE id = ${id} AND client_id = ${clientId} LIMIT 1;`);
      return reply.send(rows[0] ?? null);
    } catch (err: any) {
      server.log.error('Failed to update lead:', err && err.stack ? err.stack : err);
      return reply.status(500).send({ error: 'Failed to update lead', detail: err?.message ?? String(err) });
    }
  });

  // delete lead
  server.delete('/:id', { preHandler: (server as any).authenticate }, async (req: any, reply) => {
    const id = Number(req.params.id);
    const clientId = req.user?.userId;
    try {
      await db.execute(sql`DELETE FROM leads WHERE id = ${id} AND client_id = ${clientId};`);
      return reply.send({ success: true });
    } catch (err: any) {
      server.log.error('Failed to delete lead:', err && err.stack ? err.stack : err);
      return reply.status(500).send({ error: 'Failed to delete lead', detail: err?.message ?? String(err) });
    }
  });
};

export default leadsRoutes;
