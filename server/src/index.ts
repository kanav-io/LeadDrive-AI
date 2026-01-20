import Fastify from 'fastify';
import cors from '@fastify/cors';
import fastifyJwt from '@fastify/jwt';
import helmet from '@fastify/helmet';
import multipart from '@fastify/multipart';
import dotenv from 'dotenv';
import { createDb } from './db';

// Route Imports
import authRoutes from './routes/auth';
import leadsRoutes from './routes/leads';
import kbRoutes from './routes/knowledgebase'; 
import settingsRoutes from './routes/settings';
import overviewRoutes from './routes/overview';
import webhookRoutes from './routes/webhook';
import integrationsRoutes from './routes/integrations'; 

// --- START THE WORKER ---
import './workers/messageWorker';

import startCleanupJob from './utils/cronJobs';

dotenv.config();

const PORT = Number(process.env.PORT ?? 4000);
const jwtSecret = process.env.JWT_SECRET;

if (!jwtSecret) {
  console.error('JWT_SECRET missing in environment. Copy .env.example to .env and set JWT_SECRET');
  process.exit(1);
}

const server = Fastify({ 
  logger: true,
  ignoreTrailingSlash: true,

  bodyLimit: 30 * 1024 * 1024
 });

async function bootstrap() {
  await server.register(cors, { origin: true });

  await server.register(helmet, {
    global: true 
  });
  
  await server.register(multipart, {
    limits: {
      fileSize: 20 * 1024 * 1024
    }
  });

  await server.register(fastifyJwt as any, { secret: jwtSecret! });

  server.decorate('authenticate', async function (request: any, reply: any) {
    try {
      await request.jwtVerify();
    } catch (err: any) {
      const devDetail = process.env.NODE_ENV !== 'production' ? { detail: err?.message ?? err } : {};
      reply.code(401).send({ error: 'Unauthorized', ...devDetail });
    }
  });

  try {
    const db = await createDb();
    (server as any).db = db;
    (server as any).dbClient = (db as any).client ?? null;
    server.log.info('DB initialized and attached to server');
  } catch (err: unknown) {
    server.log.error({ err }, 'Failed to initialize DB');
    process.exit(1);
  }

  // --- REGISTER ROUTES ---

  await server.register(authRoutes, { prefix: '/api/auth' });

  // Client-scoped resources
  await server.register(overviewRoutes, { prefix: '/api/client/overview' });
  
  await server.register(kbRoutes, { prefix: '/api/knowledge' });
  
  await server.register(settingsRoutes, { prefix: '/api/client/settings' });
  await server.register(leadsRoutes, { prefix: '/api/client/leads' });

  // --- INTEGRATIONS HUB ---
  await server.register(integrationsRoutes, { prefix: '/api/client/integrations' });

  await server.register(webhookRoutes, { prefix: '/api/webhooks' });

  startCleanupJob();

  server.get('/health', async () => ({ status: 'ok', now: new Date().toISOString() }));

  server.get('/', async () => ({ status: 'online', service: 'Kwalify API 🤖' }));
  
  server.head('/', async (request, reply) => reply.status(200).send());

  try {
    await server.listen({ port: PORT, host: '0.0.0.0' });
    server.log.info(`Server listening on ${PORT}`);
  } catch (err: unknown) {
    server.log.error({ err }, 'Failed to start server');
    process.exit(1);
  }

  const shutdown = async (signal: string) => {
    try {
      server.log.info(`Received ${signal} — shutting down gracefully...`);
      await server.close();
      process.exit(0);
    } catch (e) {
      server.log.error({ e }, 'Error during shutdown');
      process.exit(1);
    }
  };
  process.on('SIGINT', () => shutdown('SIGINT'));

  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

bootstrap();