import Fastify from 'fastify';
import cors from '@fastify/cors';
import fastifyJwt from '@fastify/jwt';
import dotenv from 'dotenv';
import { createDb } from './db';

// Route Imports
import authRoutes from './routes/auth';
import leadsRoutes from './routes/leads';
import kbRoutes from './routes/knowledgebase';
import settingsRoutes from './routes/settings';
import overviewRoutes from './routes/overview';
import webhookRoutes from './routes/webhook';

// --- START THE WORKER ---
import './workers/messageWorker';

dotenv.config();

const PORT = Number(process.env.PORT ?? 4000);
const jwtSecret = process.env.JWT_SECRET;

if (!jwtSecret) {
  console.error('JWT_SECRET missing in environment. Copy .env.example to .env and set JWT_SECRET');
  process.exit(1);
}

const server = Fastify({ logger: true });

async function bootstrap() {
  // register plugins that do not depend on DB
  await server.register(cors, { origin: true });

  // JWT registration
  await server.register(fastifyJwt as any, { secret: jwtSecret! });

  // decorate authenticate (fastify-jwt)
  server.decorate('authenticate', async function (request: any, reply: any) {
    try {
      await request.jwtVerify();
      return;
    } catch (err: any) {
      const devDetail = process.env.NODE_ENV !== 'production' ? { detail: err?.message ?? err } : {};
      reply.code(401).send({ error: 'Unauthorized', ...devDetail });
      return;
    }
  });

  // Initialize DB
  try {
    const db = await createDb();
    (server as any).db = db;
    try {
      (server as any).dbClient = (db as any).client ?? null;
    } catch {
      (server as any).dbClient = null;
    }
    server.log.info('DB initialized and attached to server');
  } catch (err: unknown) {
    server.log.error({ err }, 'Failed to initialize DB');
    process.exit(1);
  }

  // Register routes
  await server.register(authRoutes, { prefix: '/api/auth' });

  // Client-scoped resources
  await server.register(overviewRoutes, { prefix: '/api/client/overview' });
  await server.register(kbRoutes, { prefix: '/api/client/knowledgebase' });
  await server.register(settingsRoutes, { prefix: '/api/client/settings' });
  await server.register(leadsRoutes, { prefix: '/api/client/leads' });

  // Register Webhook Route (Public)
  await server.register(webhookRoutes, { prefix: '/api/webhooks' });

  server.get('/health', async () => ({ status: 'ok', now: new Date().toISOString() }));

  // start listening
  try {
    await server.listen({ port: PORT, host: '0.0.0.0' });
    server.log.info(`Server listening on ${PORT}`);
    server.log.info(`Webhook Active at: http://localhost:${PORT}/api/webhooks/whatsapp`);
  } catch (err: unknown) {
    server.log.error({ err }, 'Failed to start server');
    process.exit(1);
  }

  // graceful shutdown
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