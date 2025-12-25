import { Worker, Job } from 'bullmq';
import connection from '../config/redis';
import { createDb, getSqlClient } from '../db';
import { generateAIResponse, buildSystemPrompt } from '../lib/ai';
import { dispatchMessage } from '../lib/dispatcher';
import { QUEUE_NAME } from '../lib/queue';

interface ClientData {
  id: number;
  email: string;
  name: string;
  product_details: any;
  company_details: any;
  agent_config: any;
  integrations: any;
}

interface LeadData {
  id: number;
  client_id: number;
  lead_name: string;
  lead_contact: any;
}

interface JobData {
  clientId: string; 
  platform: 'telegram' | 'whatsapp' | 'instagram' | 'sms' | 'email';
  from: string;
  text: string;
}

const worker = new Worker<JobData>(QUEUE_NAME, async (job: Job<JobData>) => {
  const { clientId, platform, from, text } = job.data;

  await createDb();
  const sql = getSqlClient();

  console.log(`[Worker] 👷 Job: Client ${clientId} | From: ${from}`);

  try {
    const targetClientId = parseInt(clientId, 10);
    const clients = await sql`SELECT * FROM clients WHERE id = ${targetClientId} LIMIT 1`;

    if (!clients?.length) return;
    const client = clients[0] as ClientData;

    const existingLeads = await sql`
      SELECT * FROM leads 
      WHERE client_id = ${client.id} 
      AND lead_contact->>'phone' = ${from}
      LIMIT 1
    `;

    if (!existingLeads.length) return;
    const lead = existingLeads[0] as LeadData;

    // 1. Get sequence and save inbound
    const lastMsg = await sql`SELECT MAX(seq) as max_seq FROM messages WHERE lead_id = ${lead.id}`;
    const nextSeq = (lastMsg[0]?.max_seq || 0) + 1;

    await sql`
      INSERT INTO messages (lead_id, seq, role, content, platform) 
      VALUES (${lead.id}, ${nextSeq}, 'lead', ${text}, ${platform})
    `;
    
    await sql`UPDATE leads SET status = 'active', unlocked_until = NOW() + INTERVAL '24 hours' WHERE id = ${lead.id}`;

    // 2. History for AI
    const historyLogs = await sql`
      SELECT role, content FROM messages WHERE lead_id = ${lead.id} AND seq < ${nextSeq}
      ORDER BY seq DESC LIMIT 10
    `;
    const conversationHistory = historyLogs.reverse().map((h: any) => ({
      role: h.role, 
      content: h.content
    }));

    // 3. AI Brain
    const systemPrompt = buildSystemPrompt({
      name: client.name,
      details: client.company_details || {},
      product: client.product_details || {},
      agent: client.agent_config || {}
    });

    const aiReply = await generateAIResponse(text, systemPrompt, conversationHistory);
    
    // 4. Dispatch using Zod keys
    await dispatchMessage(platform, client.integrations || {}, from, aiReply);

    // 5. Save outbound
    await sql`
      INSERT INTO messages (lead_id, seq, role, content, platform) 
      VALUES (${lead.id}, ${nextSeq + 1}, 'agent', ${aiReply}, ${platform})
    `;

    console.log(`[Worker] ✅ Success: ${lead.lead_name}`);

  } catch (err) {
    console.error(`[Worker] 💥 Error:`, err);
    throw err; // Critical for BullMQ to know it failed
  }
}, {
  connection,
  concurrency: 1, // Stay in free-tier limits
  // If 'backoff' property gives you a TS error, remove it and use the strategy below
  settings: {
    backoffStrategy: (attempts: number) => attempts * 10000 
  }
});
