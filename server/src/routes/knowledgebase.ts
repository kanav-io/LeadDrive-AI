import { FastifyPluginAsync } from 'fastify';
import { eq, and } from 'drizzle-orm';
import { clients, knowledgeBase } from '../db/schema';
import { BusinessIdentitySchema } from '../schemas';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { extractText } from 'unpdf';
import puppeteer from 'puppeteer';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
const model = genAI.getGenerativeModel({ model: "text-embedding-004" });

function chunkText(text: string, chunkSize: number = 1000): string[] {
  if (!text) return [];
  const clean = text.replace(/\s+/g, ' ').trim();
  const regex = new RegExp(`.{1,${chunkSize}}`, 'g');
  return clean.match(regex) || [];
}

const kbRoutes: FastifyPluginAsync = async (server) => {
  server.addHook('preHandler', server.authenticate);

  function getClientId(req: any): number {
    const user = req.user as any;
    const id = user.userId;
    return Number(id);
  }

  server.get('/', async (req, reply) => {
    const clientId = getClientId(req);
    if (!clientId || isNaN(clientId)) return reply.code(401).send({ error: 'Unauthorized' });

    try {
      const clientRows = await server.db
        .select({ details: clients.details })
        .from(clients)
        .where(eq(clients.id, clientId))
        .limit(1);

      if (!clientRows.length) return reply.code(404).send({ error: 'Client not found' });

      const kbRows = await server.db
        .select({
          sourceName: knowledgeBase.sourceName,
          sourceType: knowledgeBase.sourceType,
          createdAt: knowledgeBase.createdAt
        })
        .from(knowledgeBase)
        .where(eq(knowledgeBase.clientId, clientId));

      const sourcesMap = new Map();
      kbRows.forEach((row: any) => {
        if (!sourcesMap.has(row.sourceType)) {
          sourcesMap.set(row.sourceType, {
            name: row.sourceName,
            type: row.sourceType,
            date: row.createdAt
          });
        }
      });

      return reply.code(200).send({
        form: clientRows[0].details || {},
        slots: Array.from(sourcesMap.values())
      });

    } catch (err) {
      server.log.error(err);
      return reply.code(500).send({ error: 'Internal Server Error' });
    }
  });

  server.put('/', async (req, reply) => {
    const clientId = getClientId(req);
    if (!clientId || isNaN(clientId)) return reply.code(401).send({ error: 'Unauthorized' });

    const parsed = BusinessIdentitySchema.safeParse(req.body);

    if (!parsed.success) {
      return reply.code(400).send({
        error: 'Validation Error',
        details: parsed.error.format()
      });
    }

    try {
      await server.db.update(clients)
        .set({ details: parsed.data })
        .where(eq(clients.id, clientId));

      return reply.code(200).send({ success: true, form: parsed.data });

    } catch (err) {
      server.log.error(err);
      return reply.code(500).send({ error: 'Update failed' });
    }
  });

  server.post('/upload-pdf', async (req, reply) => {
    const clientId = getClientId(req);
    if (!clientId || isNaN(clientId)) return reply.code(401).send({ error: 'Unauthorized' });

    try {
      const data = await (req as any).file();
      if (!data) return reply.code(400).send({ error: 'No file uploaded' });
      if (data.mimetype !== 'application/pdf') return reply.code(400).send({ error: 'Invalid file type' });

      const buffer = await data.toBuffer();
      const uint8Array = new Uint8Array(buffer);
      const { text, totalPages } = await extractText(uint8Array);

      const rawText = Array.isArray(text) ? text.join(' ') : text;
      const cleanText = rawText.replace(/\s+/g, ' ').trim();
      const chunks = chunkText(cleanText);

      if (chunks.length === 0) return reply.code(400).send({ error: 'Empty PDF or Unreadable Text' });

      await server.db.delete(knowledgeBase)
        .where(and(eq(knowledgeBase.clientId, clientId), eq(knowledgeBase.sourceType, 'pdf')));

      const inserts = [];
      for (const chunk of chunks) {

        await new Promise(r => setTimeout(r, 200));
        
        const result = await model.embedContent(chunk);

        if (result.embedding && result.embedding.values) {
           inserts.push({
            clientId,
            content: chunk,
            sourceType: 'pdf',
            sourceName: data.filename,
            embedding: result.embedding.values,
            metadata: { pages: totalPages }
          });
        }
      }

      if (inserts.length > 0) {
        await server.db.insert(knowledgeBase).values(inserts);
      }

      return reply.code(200).send({ success: true, name: data.filename, chunks: inserts.length });

    } catch (err: any) {
      server.log.error(err);
      return reply.code(500).send({ error: 'PDF processing failed' });
    }
  });

  server.post('/sync-web', async (req, reply) => {
    const clientId = getClientId(req);
    if (!clientId || isNaN(clientId)) return reply.code(401).send({ error: 'Unauthorized' });

    const { url } = req.body as { url: string };
    if (!url || !url.startsWith('http')) return reply.code(400).send({ error: 'Valid URL required' });

    let browser;
    try {

      browser = await puppeteer.launch({
        headless: true,
        args: [
          '--no-sandbox', 
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage', // Prevents memory crash on Docker
          '--disable-gpu'            // Prevents graphics crash on Headless Server
        ],
      });

      const page = await browser.newPage();
      await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/100.0.4896.127 Safari/537.36');
      
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });

      const pageContent = await page.evaluate(() => {
        const doc = (globalThis as any).document;
        doc.querySelectorAll('script, style, nav, footer, iframe, svg').forEach((e: any) => e.remove());
        return doc.body.innerText || "";
      });

      const cleanText = pageContent.replace(/\s+/g, ' ').trim();
      if (cleanText.length < 50) return reply.code(400).send({ error: 'Content too short' });

      const chunks = chunkText(cleanText);

      await server.db.delete(knowledgeBase)
        .where(and(eq(knowledgeBase.clientId, clientId), eq(knowledgeBase.sourceType, 'web')));

      const inserts = [];
      for (const chunk of chunks) {

        await new Promise(r => setTimeout(r, 200));
        
        const result = await model.embedContent(chunk);
        if (result.embedding && result.embedding.values) {
             inserts.push({
              clientId,
              content: chunk,
              sourceType: 'web',
              sourceName: url,
              embedding: result.embedding.values
            });
        }
      }

      if (inserts.length > 0) {
        await server.db.insert(knowledgeBase).values(inserts);
      }

      return reply.code(200).send({ success: true, name: url, chunks: inserts.length });

    } catch (err: any) {
      server.log.error(err);
      if (err.message && (err.message.includes('Could not find Chrome') || err.message.includes('libX11'))) {
         return reply.code(500).send({ error: 'Server browser missing dependencies.' });
      }
      return reply.code(500).send({ error: 'Website sync failed (Puppeteer error)' });
    } finally {
      if (browser) await browser.close();
    }
  });

  server.delete('/slot/:type', async (req, reply) => {
    const clientId = getClientId(req);
    if (!clientId || isNaN(clientId)) return reply.code(401).send({ error: 'Unauthorized' });

    const { type } = req.params as { type: string };
    if (type !== 'pdf' && type !== 'web') return reply.code(400).send({ error: 'Invalid slot type' });

    try {
      const result = await server.db.delete(knowledgeBase)
        .where(and(eq(knowledgeBase.clientId, clientId), eq(knowledgeBase.sourceType, type)))
        .returning({ id: knowledgeBase.id });

      return reply.code(200).send({ success: true, deletedCount: result.length });
    } catch (err) {
      server.log.error(err);
      return reply.code(500).send({ error: 'Delete failed' });
    }
  });
};

export default kbRoutes;