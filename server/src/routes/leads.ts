import { FastifyPluginAsync } from 'fastify';
import { eq, desc } from 'drizzle-orm';
import { leads, messages, type Lead, type Message } from '../db/schema';
import { DEFAULT_PLATFORM } from '../../../shared/src/constants';
import { z } from 'zod';

const leadsRoutes: FastifyPluginAsync = async (server) => {
  server.addHook('preHandler', server.authenticate);

  function getClientId(req: any) { return Number(req.user.userId); }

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
  // 2. VALIDATION SCHEMA
  // ----------------------------------------------------------------
  const LeadInputSchema = z.object({
    name: z.string().min(1, "Name is required"),
    email: z.string().email().optional().or(z.literal('')),
    phone: z.string().optional().or(z.literal('')),
    platform: z.enum(['whatsapp', 'email', 'sms', 'telegram']).optional(), // No default here!
  });

  // Helper function for Smart Platform Logic
  function determinePlatform(input: z.infer<typeof LeadInputSchema>): string {
    if (input.platform) return input.platform;
  
    // Basic logic: Phone -> WhatsApp, Email -> Email
    if (input.phone && input.phone.length > 0) return 'whatsapp'; 
    if (input.email && input.email.length > 0) return 'email';    
  
    return DEFAULT_PLATFORM; // Fallback to 'whatsapp'
  }

  // ----------------------------------------------------------------
  // 3. ADD SINGLE LEAD (Manual)
  // ----------------------------------------------------------------
  server.post('/', async (req, reply) => {
    const clientId = getClientId(req);
    const parsed = LeadInputSchema.safeParse(req.body);
    
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Invalid Input', details: parsed.error.format() });
    }

    // APPLY SMART LOGIC HERE
    const finalPlatform = determinePlatform(parsed.data);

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
        platform: finalPlatform, // <--- Using the calculated platform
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
  // 4. BULK IMPORT
  // ----------------------------------------------------------------
  const BulkImportSchema = z.array(LeadInputSchema);

  server.post('/bulk', async (req, reply) => {
    const clientId = getClientId(req);
    const parsed = BulkImportSchema.safeParse(req.body);

    if (!parsed.success) {
      return reply.code(400).send({ error: 'Invalid CSV Data', details: parsed.error.format() });
    }

    const newLeadsData = parsed.data;
    if (newLeadsData.length === 0) return reply.send({ success: true, count: 0 });

    try {
      const lastLead = await server.db
        .select({ serial: leads.leadSerial })
        .from(leads)
        .where(eq(leads.clientId, clientId))
        .orderBy(desc(leads.leadSerial))
        .limit(1);
      
      let currentSerial = (lastLead[0]?.serial || 0);

      const leadsToInsert = newLeadsData.map((item) => {
        currentSerial++;
        return {
          clientId,
          leadSerial: currentSerial,
          leadName: item.name,
          status: 'New',
          platform: determinePlatform(item), // <--- Smart logic applied per row
          leadContact: {
            email: item.email,
            phone: item.phone
          }
        };
      });

      await server.db.insert(leads).values(leadsToInsert);
      return reply.send({ success: true, count: leadsToInsert.length });

    } catch (err) {
      server.log.error(err);
      return reply.code(500).send({ error: 'Failed to import leads' });
    }
  });

  // ----------------------------------------------------------------
  // 5. GET MESSAGES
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
  // 6. SEND MESSAGE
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

      // TODO: Actual Sending Logic Here (Twilio/SendGrid)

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