import { Worker, Job } from 'bullmq';
import connection from '../config/redis';
import { getSqlClient } from '../db'; 
import { generateAIResponse, buildSystemPrompt } from '../lib/ai';
import { dispatchMessage } from '../lib/dispatcher';
import { QUEUE_NAME } from '../lib/queue';

interface JobData {
  clientId: string; 
  platform: 'telegram' | 'whatsapp' | 'instagram';
  from: string;
  text: string;
  metadata?: any; 
}

const MSG_CREDIT_LIMIT = 30;

const worker = new Worker<JobData>(QUEUE_NAME, async (job: Job<JobData>) => {
  const { clientId, platform, from, text } = job.data;
  const sql = getSqlClient();

  console.log(`[Worker] 👷 Job ${job.id}: ${platform} from ${from}`);

  try {
    const targetClientId = parseInt(clientId, 10);
    
    const clients = await sql`SELECT * FROM clients WHERE id = ${targetClientId} LIMIT 1`;
    if (!clients?.length) {
      console.error(`[Worker] ❌ Client ${clientId} not found.`);
      return;
    }
    const client = clients[0];

    if (client.credits <= 0) {
      console.warn(`[Worker] ⛔ Client ${client.id} is OUT OF CREDITS. Pausing response.`);
      return; 
    }

    const contactField = platform === 'telegram' ? 'telegramId' 
                       : platform === 'instagram' ? 'instagramId' 
                       : 'phone';

    const existingLeads = await sql`
      SELECT * FROM leads 
      WHERE client_id = ${client.id} 
      AND lead_contact->>${contactField} = ${from}
      LIMIT 1
    `;

    let lead;

    if (existingLeads.length > 0) {
      lead = existingLeads[0];
    } else {
      console.log(`[Worker] 👤 Creating New Lead for ${from}...`);

      let leadName = `Guest ${from.slice(-4)}`;
      if (job.data.metadata) {
        const { username, firstName, lastName } = job.data.metadata;
        if (platform === 'telegram') {
          if (firstName) leadName = lastName ? `${firstName} ${lastName}` : firstName;
          else if (username) leadName = `@${username}`;
        } else if (platform === 'instagram') {
          leadName = `Insta User ${from.slice(-4)}`;
        }
      }

      const contactData = { [contactField]: from };

      const newLeads = await sql`
        INSERT INTO leads (
          client_id, 
          lead_serial, 
          lead_name, 
          lead_contact, 
          platform, 
          source, 
          status, 
          created_at
        ) VALUES (
          ${client.id}, 
          (SELECT COALESCE(MAX(lead_serial), 0) + 1 FROM leads WHERE client_id = ${client.id}),
          ${leadName}, 
          ${JSON.stringify(contactData)}::jsonb, 
          ${platform}, 
          'inbound', 
          'New', 
          NOW()
        ) RETURNING *
      `;
      lead = newLeads[0];
    }

    let nextSeq = 0;

    await sql.begin(async (tx) => {
      
      const lastMsgCheck = await tx`
        SELECT content, role FROM messages 
        WHERE lead_id = ${lead.id} 
        ORDER BY seq DESC LIMIT 1
      `;
      
      const isDuplicate = lastMsgCheck.length > 0 && 
                          lastMsgCheck[0].role === 'lead' && 
                          lastMsgCheck[0].content === text;

      const seqResult = await tx`SELECT MAX(seq) as max_seq FROM messages WHERE lead_id = ${lead.id}`;
      nextSeq = (seqResult[0]?.max_seq || 0) + 1;

      if (isDuplicate) {
        console.log(`[Worker] 🔄 Duplicate detected. Skipping DB insert.`);
      } else {
        await tx`
          INSERT INTO messages (lead_id, seq, role, content, platform) 
          VALUES (${lead.id}, ${nextSeq}, 'lead', ${text}, ${platform})
        `;

        const countResult = await tx`SELECT COUNT(*) as total FROM messages WHERE lead_id = ${lead.id}`;
        const totalMsgs = Number(countResult[0]?.total || 0);

        if (totalMsgs === MSG_CREDIT_LIMIT) {
          console.log(`[Worker] 💳 Deducting 1 Credit from Client ${client.id}`);
          await tx`UPDATE clients SET credits = credits - 1 WHERE id = ${client.id}`;
        }
        
        await tx`
          UPDATE leads 
          SET status = 'active', unlocked_until = NOW() + INTERVAL '24 hours' 
          WHERE id = ${lead.id}
        `;
      }
    });

    const historyLogs = await sql`
      SELECT role, content FROM messages 
      WHERE lead_id = ${lead.id} AND seq < ${nextSeq}
      ORDER BY seq DESC LIMIT 10
    `;
    const conversationHistory = historyLogs.reverse().map((h: any) => ({ 
      role: h.role, content: h.content 
    }));

    const systemPrompt = buildSystemPrompt({
      name: client.name,
      details: client.company_details || {},
      product: client.product_details || {},
      agent: client.agent_config || {}
    });

    console.log(`[Worker] 🤖 Generating AI Reply...`);
    const aiReply = await generateAIResponse(text, systemPrompt, conversationHistory);
    
    await dispatchMessage(platform, client.integrations || {}, from, aiReply);

    await sql`
      INSERT INTO messages (lead_id, seq, role, content, platform) 
      VALUES (${lead.id}, ${nextSeq + 1}, 'agent', ${aiReply}, ${platform})
    `;

    console.log(`[Worker] ✅ Success. Reply sent to ${lead.lead_name}.`);

  } catch (err) {
    console.error(`[Worker] 💥 Critical Failure on Job ${job.id}:`, err);
    throw err; 
  }
}, {
  connection,
  concurrency: 5, 
  limiter: { max: 10, duration: 1000 }
});

export default worker;