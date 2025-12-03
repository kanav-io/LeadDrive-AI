import { FastifyPluginAsync } from 'fastify';
import bcrypt from 'bcrypt';
import { SignupSchema, LoginSchema } from '../schemas';
import { sql } from 'drizzle-orm';

const SALT_ROUNDS = 10;

function getDb(server: any) {
  return server?.db ?? null;
}

const authRoutes: FastifyPluginAsync = async (server) => {
  const db = getDb(server);
  if (!db) {
    server.log.error('DB instance not found on server');
    throw new Error('DB client not initialized');
  }

  server.post('/signup', async (req, reply) => {
    const parsed = SignupSchema.safeParse(req.body);
    if (!parsed.success) return reply.status(400).send({ error: parsed.error.errors });

    const { email, password, name } = parsed.data;

    // check existing
    const existing = await db.execute(sql`SELECT id FROM users WHERE email = ${email} LIMIT 1;`);
    if (existing && existing.length) return reply.status(400).send({ error: 'User already exists' });

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const inserted = await db.execute(sql`
      INSERT INTO users (email, name, password_hash)
      VALUES (${email}, ${name ?? null}, ${passwordHash})
      RETURNING id, email, name, created_at;
    `);
    const user = inserted?.[0] ?? null;
    const token = server.jwt.sign({ userId: user?.id, email: user?.email });
    return reply.status(201).send({ token, user });
  });

  server.post('/login', async (req, reply) => {
    const parsed = LoginSchema.safeParse(req.body);
    if (!parsed.success) return reply.status(400).send({ error: parsed.error.errors });

    const { email, password } = parsed.data;
    const rows = await db.execute(sql`SELECT id, email, name, password_hash FROM users WHERE email = ${email} LIMIT 1;`);
    if (!rows || !rows.length) return reply.status(401).send({ error: 'Invalid credentials' });
    const user = rows[0] as any;
    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) return reply.status(401).send({ error: 'Invalid credentials' });

    const token = server.jwt.sign({ userId: user.id, email: user.email });
    return reply.send({ token, user: { id: user.id, email: user.email, name: user.name } });
  });
};

export default authRoutes;
