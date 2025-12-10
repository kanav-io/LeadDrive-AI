import { FastifyPluginAsync } from 'fastify';
import { eq, desc, and } from 'drizzle-orm';
import { leads, messages, type Lead, type Message } from '../db/schema';
// IMPORT FIX: We import both the Schema (for creation) and Base (for editing)
import { LeadInputSchema, LeadInputBase } from '../schemas'; 
import { DEFAULT_PLATFORM } from '../../../shared/src/constants';
import { z } from 'zod';

const leadsRoutes: FastifyPluginAsync = async (server) => {
  // Security Hook
  server.addHook('preHandler', server.authenticate);

  // Helper: Get Client ID
  function getClientId(req: any) { return Number(req.user.userId); }

  // Helper: Smart Platform Detection
  function determinePlatform(data: any): string {
    if (data.platform && data.platform !== DEFAULT_PLATFORM) return data.platform;
    if (data.phone && data.phone.length > 0) return 'whatsapp'; 
    if (data.email && data.email.length > 0) return 'email';    
    return DEFAULT_PLATFORM; 
  }

  // Helper: Type Definition for Bulk Insert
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

      const formatted = await Promise.all(userLeads.map(async (lead: Lead) => {
        const contact = lead.leadContact as any || {};
        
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
          email: contact.email || '',
          phone: contact.phone || '',
          status: lead.status || 'New',
          date: lastMsg[0]?.createdAt || lead.createdAt 
        };
      }));

      return reply.send(formatted);
    } catch (err) {
      server.log.error(err);
      return reply.code(500).send({ error: 'Failed to fetch leads' });
    }
  });

  // ----------------------------------------------------------------
  // 2. ADD SINGLE LEAD (Manual)
  // ----------------------------------------------------------------
  server.post('/', async (req, reply) => {
    const clientId = getClientId(req);
    
    // Strict Validation: Uses LeadInputSchema (enforces Email OR Phone)
    const parsed = LeadInputSchema.safeParse(req.body);
    
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Invalid Input', details: parsed.error.format() });
    }

    try {
      const lastLead = await server.db
        .select({ serial: leads.leadSerial })
        .from(leads)
        .where(eq(leads.clientId, clientId))
        .orderBy(desc(leads.leadSerial))
        .limit(1);
      const nextSerial = (lastLead[0]?.serial || 0) + 1;

      await server.db.insert(leads).values({
        clientId,
        leadSerial: nextSerial,
        leadName: parsed.data.name,
        status: 'New',
        platform: determinePlatform(parsed.data),
        leadContact: {
          email: parsed.data.email,
          phone: parsed.data.phone
        }
      });

      return reply.send({ success: true });
    } catch (err) {
      server.log.error(err);
      return reply.code(500).send({ error: 'Failed to create lead' });
    }
  });

  // ----------------------------------------------------------------
  // 3. BULK IMPORT (Partial Success Logic)
  // ----------------------------------------------------------------
  server.post('/bulk', async (req, reply) => {
    const clientId = getClientId(req);
    const rawData = req.body as any[]; 

    if (!Array.isArray(rawData)) {
      return reply.code(400).send({ error: "Invalid format. Expected a JSON array." });
    }

    try {
      const validLeads: LeadInsert[] = []; 
      const failedRows: { row: number; error: string }[] = [];

      const lastLead = await server.db
        .select({ serial: leads.leadSerial })
        .from(leads)
        .where(eq(leads.clientId, clientId))
        .orderBy(desc(leads.leadSerial))
        .limit(1);
      
      let currentSerial = (lastLead[0]?.serial || 0);

      for (const [index, row] of rawData.entries()) {
        // Strict Validation per row
        const parsed = LeadInputSchema.safeParse(row);

        if (!parsed.success) {
          failedRows.push({ 
            row: index + 1, 
            error: "Missing required fields (Name or Contact Info)" 
          });
        } else {
          currentSerial++;
          validLeads.push({
            clientId,
            leadSerial: currentSerial,
            leadName: parsed.data.name,
            status: 'New',
            platform: determinePlatform(parsed.data),
            leadContact: {
              email: parsed.data.email || '', 
              phone: parsed.data.phone || ''
            }
          });
        }
      }

      if (validLeads.length > 0) {
        await server.db.insert(leads).values(validLeads);
      }

      return reply.send({ 
        success: true, 
        imported: validLeads.length, 
        failed: failedRows.length,
        errors: failedRows 
      });

    } catch (err) {
      server.log.error(err);
      return reply.code(500).send({ error: 'Failed to import leads' });
    }
  });

  // ----------------------------------------------------------------
  // 4. EDIT LEAD (PUT)
  // ----------------------------------------------------------------
  server.put('/:id', async (req, reply) => {
    const clientId = getClientId(req);
    const leadId = Number((req.params as any).id);
    
    // FIX: Use LeadInputBase instead of LeadInputSchema
    // This allows us to use .partial() so users can update just the Name
    const UpdateSchema = LeadInputBase.partial().extend({
      status: z.enum(['New', 'Contacted', 'Responded', 'Qualified', 'Closed']).optional()
    });

    const parsed = UpdateSchema.safeParse(req.body);

    if (!parsed.success) {
      return reply.code(400).send({ error: 'Invalid Input', details: parsed.error.format() });
    }

    try {
      // Check ownership
      const existing = await server.db
        .select()
        .from(leads)
        .where(and(eq(leads.id, leadId), eq(leads.clientId, clientId)))
        .limit(1);

      if (!existing.length) return reply.code(404).send({ error: 'Lead not found' });

      // Determine Platform Update
      let newPlatform = existing[0].platform;
      if (parsed.data.platform) {
        newPlatform = parsed.data.platform;
      } else if (parsed.data.phone || parsed.data.email) {
         // Re-run detection if contact info changed
         newPlatform = determinePlatform({ ...parsed.data });
      }

      await server.db.update(leads)
        .set({
          leadName: parsed.data.name,
          status: parsed.data.status,
          platform: newPlatform,
          leadContact: {
            // Keep existing info if not provided in update
            email: parsed.data.email ?? (existing[0].leadContact as any).email,
            phone: parsed.data.phone ?? (existing[0].leadContact as any).phone
          }
        })
        .where(eq(leads.id, leadId));

      return reply.send({ success: true });
    } catch (err) {
      server.log.error(err);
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
      const existing = await server.db
        .select()
        .from(leads)
        .where(and(eq(leads.id, leadId), eq(leads.clientId, clientId)))
        .limit(1);

      if (!existing.length) return reply.code(404).send({ error: 'Lead not found' });

      // Cascade Delete Messages first
      await server.db.delete(messages).where(eq(messages.leadId, leadId));
      // Then Delete Lead
      await server.db.delete(leads).where(eq(leads.id, leadId));

      return reply.send({ success: true });
    } catch (err) {
      server.log.error(err);
      return reply.code(500).send({ error: 'Failed to delete lead' });
    }
  });

  // ----------------------------------------------------------------
  // 6. GET MESSAGES (Chat History)
  // ----------------------------------------------------------------
  server.get('/:id/messages', async (req: any, reply) => {
    try {
      const leadId = Number(req.params.id);
      
      const history = await server.db
        .select()
        .from(messages)
        .where(eq(messages.leadId, leadId))
        .orderBy(messages.seq);

      const formatted = history.map((msg: Message) => ({
        id: msg.id,
        sender: msg.role === 'lead' ? 'lead' : 'agent',
        text: msg.content,
        platform: msg.platform,
        time: msg.createdAt ? new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''
      }));

      return reply.send(formatted);
    } catch (err) {
      return reply.code(500).send({ error: 'Failed to fetch messages' });
    }
  });

  // ----------------------------------------------------------------
  // 7. SEND MESSAGE
  // ----------------------------------------------------------------
  const SendMessageSchema = z.object({
    text: z.string().min(1, "Message text is required"),
  });

  server.post('/:id/messages', async (req: any, reply) => {
    const leadId = Number(req.params.id);
    const parsed = SendMessageSchema.safeParse(req.body);

    if (!parsed.success) return reply.code(400).send({ error: parsed.error });

    try {
      const leadRows = await server.db
        .select({ id: leads.id, platform: leads.platform })
        .from(leads)
        .where(eq(leads.id, leadId))
        .limit(1);

      if (!leadRows.length) return reply.code(404).send({ error: 'Lead not found' });

      const lead = leadRows[0];
      const targetPlatform = lead.platform; 

      // Note: This is where you would call Twilio/SendGrid API Integration

      const lastMsg = await server.db
        .select({ seq: messages.seq })
        .from(messages)
        .where(eq(messages.leadId, leadId))
        .orderBy(desc(messages.seq))
        .limit(1);
      const nextSeq = (lastMsg[0]?.seq || 0) + 1;

      await server.db.insert(messages).values({
        leadId,
        seq: nextSeq,
        role: 'agent',
        platform: targetPlatform,
        content: parsed.data.text,
        createdAt: new Date()
      });

      return reply.send({ success: true, seq: nextSeq });

    } catch (err) {
      server.log.error(err);
      return reply.code(500).send({ error: 'Failed to send message' });
    }
  });
};

export default leadsRoutes;