import Fastify from 'fastify';
import cors from '@fastify/cors';
import fastifyJwt from '@fastify/jwt';
import dotenv from 'dotenv';
import { createDb } from './db';
import authRoutes from './routes/auth';
import leadsRoutes from './routes/leads';
import agentRoutes from './routes/agent';

dotenv.config();

const PORT = Number(process.env.PORT ?? 4000);
const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  console.error('JWT_SECRET missing in environment. Copy .env.example to .env and set JWT_SECRET');
  process.exit(1);
}

const server = Fastify({ logger: true });

// register plugins that do not depend on DB
server.register(cors, { origin: true });
server.register(fastifyJwt, { secret: JWT_SECRET });

// simple authenticate decorator using fastify-jwt
server.decorate('authenticate', async function (request: any, reply: any) {
  try {
    await request.jwtVerify();
  } catch (err) {
    reply.send(err);
  }
});

// Start server only after DB is initialized and routes registered
async function start() {
  try {
    const db = await createDb();
    // Attach both drizzle db and raw client for convenience
    (server as any).db = db;
    try {
      // if underlying postgres-js client is exposed on the drizzle instance
      (server as any).dbClient = (db as any).client ?? null;
    } catch (_) {
      (server as any).dbClient = null;
    }

    server.log.info('DB initialized and attached to server');

    // Register routes that require DB
    server.register(authRoutes, { prefix: '/api/auth' });
    server.register(leadsRoutes, { prefix: '/api/leads' });
    server.register(agentRoutes, { prefix: '/api/agent' });

    server.get('/health', async () => ({ status: 'ok', now: new Date().toISOString() }));

    await server.listen({ port: PORT, host: '0.0.0.0' });
    server.log.info(`Server listening on ${PORT}`);
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

start();
