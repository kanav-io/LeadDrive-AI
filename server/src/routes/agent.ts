// src/routes/agent.ts
import { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { sql } from 'drizzle-orm';

const SendMessageSchema = z.object({
  leadId: z.number(),
  message: z.string().min(1),
  mode: z.enum(['suggest', 'send']).optional()
});

function getDb(server: any) {
  return server?.db ?? null;
}

const agentRoutes: FastifyPluginAsync = async (server) => {
  const db = getDb(server);
  if (!db) {
    server.log.error('DB instance not found on server');
    throw new Error('DB client not initialized');
  }

  server.post('/message', { preHandler: (server as any).authenticate }, async (req: any, reply: any) => {
    const parsed = SendMessageSchema.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: parsed.error.errors });

    const { leadId, message, mode } = parsed.data;
    const clientId = req.user?.userId;
    const leadRows = await db.execute(sql`SELECT * FROM leads WHERE id = ${leadId} AND client_id = ${clientId} LIMIT 1;`);
    if (!leadRows || !leadRows.length) return reply.code(404).send({ error: 'Lead not found' });

    // store incoming client message
    await db.execute(sql`INSERT INTO conversations (lead_id, role, content) VALUES (${leadId}, 'client', ${message});`);

    // fetch conversation history
    const history = await db.execute(sql`SELECT role, content, created_at FROM conversations WHERE lead_id = ${leadId} ORDER BY created_at ASC;`);

    const openaiKey = process.env.OPENAI_API_KEY;
    let agentReply = `Auto-reply: got your message "${String(message).slice(0, 80)}" — (no LLM key configured).`;

    if (openaiKey) {
      try {
        agentReply = await callOpenAIForReply(openaiKey, history as any as MessageRow[], message);
      } catch (err: unknown) {
        // structured logging: include the error object and message
        server.log.error({ err }, 'OpenAI call failed');
        agentReply = `Auto-reply (fallback) — sorry, the LLM call failed.`;
      }
    }

    await db.execute(sql`INSERT INTO conversations (lead_id, role, content) VALUES (${leadId}, 'agent', ${agentReply});`);

    return reply.send({ leadId, suggestedReply: agentReply, saved: true });
  });
};

export default agentRoutes;

type MessageRow = { role: string; content: string; created_at: string };

async function callOpenAIForReply(apiKey: string, history: MessageRow[], latestMessage: string) {
  const system = {
    role: 'system',
    content: 'You are an AI sales assistant. Write short, polite, helpful replies which try to move the lead closer to booking a demo or buying.'
  };

  const messages: any[] = [system];
  for (const h of history) {
    let role: 'system' | 'user' | 'assistant' = 'user';
    if (h.role === 'agent') role = 'assistant';
    if (h.role === 'system') role = 'system';
    messages.push({ role, content: h.content });
  }
  messages.push({ role: 'user', content: latestMessage });

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: 'gpt-3.5-turbo',
      messages,
      max_tokens: 256,
      temperature: 0.2
    })
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`OpenAI error ${res.status}: ${text}`);
  }
  const j: any = await res.json(); // cast to any to safely access nested props
  const assistantReply = j?.choices?.[0]?.message?.content ?? 'Sorry, no reply generated.';
  return String(assistantReply).trim();
}
