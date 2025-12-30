import { FastifyPluginAsync } from 'fastify';
import { eq, desc, and } from 'drizzle-orm';
import { leads, messages, type Lead, type Message } from '../db/schema';
import { LeadInputSchema, LeadInputBase } from '../schemas';
import { DEFAULT_PLATFORM } from '../../../shared/src/constants';
import { z } from 'zod';

const leadsRoutes: FastifyPluginAsync = async (server) => {
  server.addHook('preHandler', server.authenticate);

  function getClientId(req: any) { return Number(req.user.userId); }

  function determinePlatform(data: any): string {
    if (data.platform && data.platform !== DEFAULT_PLATFORM) return data.platform;
    if (data.phone && data.phone.length > 0) return 'whatsapp';
    if (data.email && data.email.length > 0) return 'email';
    return DEFAULT_PLATFORM;
  }

  type LeadInsert = typeof leads.$inferInsert;

  // ----------------------------------------------------------------
  // 1. GET ALL LEADS
  // ----------------------------------------------------------------
  server.get('/', async (req, reply) => {
    try {
      const clientId = getClientId(req);
      const userLeads = await server.db
        .select()
        .from(leads)
        .where(eq(leads.clientId, clientId))
        .orderBy(desc(leads.createdAt));

      const closedCount = userLeads.filter((l: Lead) => l.status === 'Closed').length;
      const contactedCount = userLeads.filter((l: Lead) => l.status !== 'New').length;

      const conversionRate = contactedCount > 0
        ? ((closedCount / contactedCount) * 100).toFixed(1) + '%'
        : '0%';

      const stats = {
        total: userLeads.length,
        auto: userLeads.filter((l: Lead) => l.source === 'auto').length,
        manual: userLeads.filter((l: Lead) => l.source === 'manual').length,
        conversionRate
      };

      const formatted = await Promise.all(userLeads.map(async (lead: Lead) => {

        const lastMsg = await server.db
          .select({ createdAt: messages.createdAt })
          .from(messages)
          .where(eq(messages.leadId, lead.id))
          .orderBy(desc(messages.seq))
          .limit(1);

        return {
          id: lead.id,
          name: lead.leadName,
          platform: lead.platform,
          source: lead.source,
          leadContact: lead.leadContact,
          status: lead.status || 'New',
          date: lastMsg[0]?.createdAt || lead.createdAt
        };
      }));

      return reply.send({ leads: formatted, stats });
    } catch (err) {
      server.log.error(err);
      return reply.code(500).send({ error: 'Failed to fetch leads' });
    }
  });

  // ----------------------------------------------------------------
  // 2. ADD SINGLE LEAD 
  // ----------------------------------------------------------------
  server.post('/', async (req, reply) => {
    const clientId = getClientId(req);
    const parsed = LeadInputSchema.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: 'Invalid Input', details: parsed.error.format() });

    try {
      const lastLead = await server.db.select({ serial: leads.leadSerial }).from(leads).where(eq(leads.clientId, clientId)).orderBy(desc(leads.leadSerial)).limit(1);
      const nextSerial = (lastLead[0]?.serial || 0) + 1;

      await server.db.insert(leads).values({
        clientId,
        leadSerial: nextSerial,
        leadName: parsed.data.name,
        status: 'New',
        platform: determinePlatform(parsed.data),
        source: 'manual',
        leadContact: { phone: parsed.data.phone }
      });
      return reply.send({ success: true });
    } catch (err) { return reply.code(500).send({ error: 'Failed to create lead' }); }
  });

  // ----------------------------------------------------------------
  // 3. BULK IMPORT 
  // ----------------------------------------------------------------
  server.post('/bulk', async (req, reply) => {
    const clientId = getClientId(req);
    const rawData = req.body as any[];
    if (!Array.isArray(rawData)) return reply.code(400).send({ error: "Invalid format" });

    try {
      const validLeads: LeadInsert[] = [];
      const failedRows: { row: number; error: string }[] = [];
      const lastLead = await server.db.select({ serial: leads.leadSerial }).from(leads).where(eq(leads.clientId, clientId)).orderBy(desc(leads.leadSerial)).limit(1);
      let currentSerial = (lastLead[0]?.serial || 0);

      for (const [index, row] of rawData.entries()) {
        const parsed = LeadInputSchema.safeParse(row);
        if (!parsed.success) {
          failedRows.push({ row: index + 1, error: "Missing fields" });
        } else {
          currentSerial++;
          validLeads.push({
            clientId,
            leadSerial: currentSerial,
            leadName: parsed.data.name,
            status: 'New',
            platform: determinePlatform(parsed.data),
            source: 'manual',
            leadContact: { phone: parsed.data.phone || '' }
          });
        }
      }
      if (validLeads.length > 0) await server.db.insert(leads).values(validLeads);
      return reply.send({ success: true, imported: validLeads.length, failed: failedRows.length, errors: failedRows });
    } catch (err) { return reply.code(500).send({ error: 'Failed to import' }); }
  });

  // ----------------------------------------------------------------
  // 4. EDIT LEAD 
  // ----------------------------------------------------------------
  server.put('/:id', async (req, reply) => {
    const clientId = getClientId(req);
    const leadId = Number((req.params as any).id);

    const UpdateSchema = LeadInputBase.extend({
      status: z.enum(['New', 'Contacted', 'Responded', 'Qualified', 'Closed']).optional()
    }).partial();

    const parsed = UpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      console.log(parsed.error)
      return reply.code(400).send({
        error: 'Invalid Input',
        details: parsed.error.format()
      });
    }

    try {
      const existing = await server.db.select()
        .from(leads)
        .where(and(eq(leads.id, leadId), eq(leads.clientId, clientId)))
        .limit(1);

      if (!existing.length) return reply.code(404).send({ error: 'Lead not found' });

      const currentLead = existing[0];
      const currentContact = (currentLead.leadContact as Record<string, any>) || {};

      await server.db.update(leads)
        .set({
          leadName: parsed.data.name ?? currentLead.leadName,
          status: parsed.data.status ?? currentLead.status,
          platform: parsed.data.platform ?? currentLead.platform,

          leadContact: {
            ...currentContact,
            ...(parsed.data.phone !== undefined && { phone: parsed.data.phone }),
          }
        })
        .where(eq(leads.id, leadId));

      return reply.send({ success: true });
    } catch (err) {
      console.error("Update Lead Error:", err);
      return reply.code(500).send({ error: 'Failed to update lead' });
    }
  });

  // ----------------------------------------------------------------
  // 5. DELETE LEAD 
  // ----------------------------------------------------------------
  server.delete('/:id', async (req, reply) => {
    const clientId = getClientId(req);
    const leadId = Number((req.params as any).id);
    try {
      await server.db.delete(messages).where(eq(messages.leadId, leadId));
      await server.db.delete(leads).where(and(eq(leads.id, leadId), eq(leads.clientId, clientId)));
      return reply.send({ success: true });
    } catch (err) { return reply.code(500).send({ error: 'Failed' }); }
  });

  // ----------------------------------------------------------------
  // 6. MESSAGES (GET) 
  // ----------------------------------------------------------------
  server.get('/:id/messages', async (req: any, reply) => {
    try {
      const leadId = Number(req.params.id);
      const history = await server.db.select().from(messages).where(eq(messages.leadId, leadId)).orderBy(messages.seq);
      const formatted = history.map((msg: Message) => ({
        id: msg.id, sender: msg.role === 'lead' ? 'lead' : 'agent', text: msg.content, platform: msg.platform,
        time: msg.createdAt ? new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''
      }));
      return reply.send(formatted);
    } catch (err) { return reply.code(500).send({ error: 'Failed' }); }
  });

  // ----------------------------------------------------------------
  // 7. SEND MESSAGE
  // ----------------------------------------------------------------
  server.post('/:id/messages', async (req: any, reply) => {
    const leadId = Number(req.params.id);
    const parsed = z.object({ text: z.string().min(1) }).safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: 'Empty message' });

    try {
      const leadRows = await server.db.select({ platform: leads.platform }).from(leads).where(eq(leads.id, leadId)).limit(1);
      const lastMsg = await server.db.select({ seq: messages.seq }).from(messages).where(eq(messages.leadId, leadId)).orderBy(desc(messages.seq)).limit(1);

      const insertedRows = await server.db.insert(messages).values({
        leadId,
        seq: (lastMsg[0]?.seq || 0) + 1,
        role: 'agent',
        platform: leadRows[0].platform,
        content: parsed.data.text,
        createdAt: new Date()
      }).returning();

      const newMsg = insertedRows[0];

      return reply.send({
        id: newMsg.id,
        sender: 'agent',
        text: newMsg.content,
        platform: newMsg.platform,
        time: newMsg.createdAt ? new Date(newMsg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Just now'
      });

    } catch (err) { return reply.code(500).send({ error: 'Failed' }); }
  });
};

export default leadsRoutes;