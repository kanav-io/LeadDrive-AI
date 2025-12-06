import 'fastify';
import type { FastifyRequest, FastifyReply } from 'fastify';
import type { DrizzleClient } from '../db';

declare module 'fastify' {
  interface FastifyInstance {
    
    db: DrizzleClient;
    dbClient?: any;        // optional raw client (postgres-js), keep any if unsure
    jwt?: any;             // fastify-jwt decorator
    authenticate: (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
  }

  interface FastifyRequest {
    user?: any;
  }
}
