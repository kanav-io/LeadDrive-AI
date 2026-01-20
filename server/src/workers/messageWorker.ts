import { Worker, Job } from 'bullmq';
import IORedis from 'ioredis';
import connection from '../config/redis';
import { getSqlClient } from '../db';
import { generateAIResponse, buildRAGSystemPrompt } from '../lib/ai';
import { dispatchMessage } from '../lib/dispatcher';
import { QUEUE_NAME } from '../lib/queue';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
const embeddingModel = genAI.getGenerativeModel({ model: "text-embedding-004" });

interface JobData {
  clientId: string;
  platform: 'telegram' | 'whatsapp' | 'instagram';
  from: string;
  text: string;
  metadata?: any;
}

// ⚡ EFFICIENCY: Fetch only top 3 chunks with >0.5 relevance
async function getRelevantContext(sql: any, clientId: number, query: string) {
  try {
    const result = await embeddingModel.embedContent(query);
    const vector = result.embedding.values;
    const vectorStr = `[${vector.join(',')}]`;

    const chunks = await sql`
      SELECT content, (1 - (embedding <=> ${vectorStr})) as similarity
      FROM knowledge_base
      WHERE client_id = ${clientId}
      ORDER BY similarity DESC
      LIMIT 3
    `;

    // Strict Threshold: Ignore "noise" to prevent hallucinations
    const relevant = chunks.filter((c: any) => c.similarity > 0.5);
    
    if (relevant.length === 0) return null;
    return relevant.map((c: any) => c.content).join('\n\n---\n\n');

  } catch (err) {
    console.error(`[RAG] Error fetching context:`, err);
    return null;
  }
}

const worker = new Worker<JobData>(QUEUE_NAME, async (job: Job<JobData>) => {
  const { clientId, platform, from, text } = job.data;
  const sql = getSqlClient();

  console.log(`[Worker] 👷 Job ${job.id}: ${platform} from ${from}`);

  try {
    const targetClientId = parseInt(clientId, 10);
    const clients = await sql`SELECT * FROM clients WHERE id = ${targetClientId} LIMIT 1`;
    if (!clients?.length) return;
    const client = clients[0];

    // Credit Check
    if (client.credits <= 0) {
      console.warn(`[Worker] ⛔ Client ${client.id} OUT OF CREDITS.`);
      return;
    }

    // Lead Lookup / Creation Logic
    const contactField = platform === 'telegram' ? 'telegramId' : platform === 'instagram' ? 'instagramId' : 'phone';
    const existingLeads = await sql`SELECT * FROM leads WHERE client_id = ${client.id} AND lead_contact->>${contactField} = ${from} LIMIT 1`;
    
    let lead;
    if (existingLeads.length > 0) {
      lead = existingLeads[0];
    } else {
      console.log(`[Worker] 👤 Creating New Lead...`);
      const contactData = { [contactField]: from };
      const newLeads = await sql`
        INSERT INTO leads (client_id, lead_serial, lead_name, lead_contact, platform, source, status, created_at) 
        VALUES (${client.id}, (SELECT COALESCE(MAX(lead_serial), 0) + 1 FROM leads WHERE client_id = ${client.id}), ${`Guest ${from.slice(-4)}`}, ${JSON.stringify(contactData)}::jsonb, ${platform}, 'inbound', 'New', NOW()) 
        RETURNING *`;
      lead = newLeads[0];
    }

    let nextSeq = 0;
    
    // Transaction: Save User Message
    await sql.begin(async (tx) => {
      const lastMsg = await tx`SELECT content, role FROM messages WHERE lead_id = ${lead.id} ORDER BY seq DESC LIMIT 1`;
      const isDuplicate = lastMsg.length > 0 && lastMsg[0].role === 'lead' && lastMsg[0].content === text;
      
      if (!isDuplicate) {
        const seqRes = await tx`SELECT MAX(seq) as max_seq FROM messages WHERE lead_id = ${lead.id}`;
        nextSeq = (seqRes[0]?.max_seq || 0) + 1;
        
        await tx`INSERT INTO messages (lead_id, seq, role, content, platform) VALUES (${lead.id}, ${nextSeq}, 'lead', ${text}, ${platform})`;
        
        // Deduct Credits on 20th and 60th message (Efficiency Rule)
        const countRes = await tx`SELECT COUNT(*) as total FROM messages WHERE lead_id = ${lead.id}`;
        const totalMsgs = Number(countRes[0]?.total || 0);
        if (totalMsgs === 20 || totalMsgs === 60) {
           await tx`UPDATE clients SET credits = credits - 1 WHERE id = ${client.id}`;
        }
      }
    });

    // ⚡ CONTEXT: Only fetch last 10 messages for speed & focus
    const historyLogs = await sql`
      SELECT role, content FROM messages 
      WHERE lead_id = ${lead.id} AND seq < ${nextSeq}
      ORDER BY seq DESC LIMIT 10
    `;
    const conversationHistory = historyLogs.reverse().map((h: any) => ({
      role: h.role, content: h.content
    }));

    // RAG Retrieval
    console.log(`[Worker] 🔍 Performing RAG Search...`);
    const knowledgeContext = await getRelevantContext(sql, client.id, text);
    
    const details = client.details || {}; 
    const agent = client.agent_config || {};
    
    // Build Prompt
    const systemPrompt = buildRAGSystemPrompt({
      agentName: agent.botName || 'Raghav',
      companyName: details.businessName || 'Kwalify',
      industry: details.industry || 'Tech',
      platform: platform,
      knowledgeContext: knowledgeContext,
      companyDetails: details,
      goal: agent.goal || 'Convert lead',
      ctaLink: details.redirectUrl || details.website || "https://kwalify.in",
      supportContact: details.supportPhone || "Support"
    });

    // Generate & Send
    console.log(`[Worker] 🤖 Generating AI Reply...`);
    const aiReply = await generateAIResponse(text, systemPrompt, conversationHistory);
    
    await dispatchMessage(platform, client.integrations || {}, from, aiReply);

    // Save Agent Reply
    await sql`INSERT INTO messages (lead_id, seq, role, content, platform) VALUES (${lead.id}, ${nextSeq + 1}, 'agent', ${aiReply}, ${platform})`;
    console.log(`[Worker] ✅ Reply Sent.`);

  } catch (err) {
    console.error(`[Worker] 💥 Error on Job ${job.id}:`, err);
    throw err;
  }
}, {
  connection: connection as IORedis,
  concurrency: 5,
  limiter: { max: 10, duration: 1000 }
});

export default worker;