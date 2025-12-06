import { FastifyPluginAsync } from 'fastify';
import bcrypt from 'bcrypt';
import { SignupSchema, LoginSchema } from '../schemas';
import { eq, and } from 'drizzle-orm'; 
import { clients } from '../db/schema'; 

const SALT_ROUNDS = 10;

const authRoutes: FastifyPluginAsync = async (server) => {
  const db = server.db;

  if (!db) {
    server.log.error('DB instance not found on server');
    throw new Error('DB client not initialized');
  }

  // --- SIGNUP ROUTE ---
  server.post('/signup', async (req, reply) => {
    const parsed = SignupSchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: parsed.error.errors });
    }

    const { email, password, name } = parsed.data;
    console.log(parsed.data)
    // Check existing by (email + name) uniqueness
    const existingUsers = await db
      .select({ id: clients.id })
      .from(clients)
      .where(and(
        eq(clients.email, email),
        eq(clients.name, name)
      ))
      .limit(1);

    if (existingUsers.length > 0) {
      return reply.status(400).send({ error: 'Client already exists with that email and name' });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    // Insert only the basic details
    const inserted = await db.insert(clients).values({
      email,
      name,
      passwordHash: passwordHash, 
    }).returning({
      id: clients.id,
      email: clients.email,
      name: clients.name,
      createdAt: clients.createdAt
    });

    const newClient = inserted[0];
    const token = server.jwt.sign({ userId: newClient.id, email: newClient.email });

    return reply.status(201).send({ token, client: newClient });
  });

  // --- LOGIN ROUTE ---
  server.post('/login', async (req, reply) => {
    const parsed = LoginSchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: parsed.error.errors });
    }

    const { email, password, name } = parsed.data;
    console.log(parsed.data, " , login")
    const rows = await db
      .select()
      .from(clients)
      .where(and(
        eq(clients.email, email),
        eq(clients.name, name)
      ))
      .limit(1);

    if (rows.length === 0) {
      return reply.status(401).send({ error: 'Invalid credentials' });
    }

    const client = rows[0];

    // Verify Password
    const match = await bcrypt.compare(password, client.passwordHash);
    if (!match) {
      return reply.status(401).send({ error: 'Invalid credentials' });
    }

    const token = server.jwt.sign({ userId: client.id, email: client.email });

    return reply.send({ 
      token, 
      client: { 
        id: client.id, 
        email: client.email, 
        name: client.name 
      } 
    });
  });
};

export default authRoutes;