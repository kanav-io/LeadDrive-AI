import { FastifyPluginAsync } from 'fastify';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcrypt';
import { clients } from '../db/schema';
import { LoginSchema, SignupSchema } from '../schemas';

const authRoutes: FastifyPluginAsync = async (server) => {

  // ----------------------------------------------------------------
  // POST /api/auth/signup
  // ----------------------------------------------------------------
  server.post('/signup', async (req, reply) => {
    // 1. Validate Input
    const parsed = SignupSchema.safeParse(req.body);
    
    if (!parsed.success) {
      return reply.code(400).send({ 
        error: 'Invalid Input', 
        details: parsed.error.format() 
      });
    }

    const { email, password, name } = parsed.data;

    try {
      // 2. Check if user exists
      const existingUser = await server.db
        .select()
        .from(clients)
        .where(eq(clients.email, email));

      if (existingUser.length > 0) {
        return reply.code(409).send({ error: 'Email already exists' });
      }

      // 3. Hash Password
      const hashedPassword = await bcrypt.hash(password, 10);
      
      // 4. Create User (FIXED: Changed 'fullName' to 'name')
      const newUser = await server.db.insert(clients).values({
        email,
        passwordHash: hashedPassword,
        name: name, // <--- THIS WAS THE FIX (Matched to DB column)
        companyDetails: {},
        productDetails: {}
      }).returning();

      // 5. Generate Token
      const token = server.jwt.sign({ 
        userId: newUser[0].id, 
        email: newUser[0].email 
      });

      // Use 'name' here too to match your schema
      return reply.code(201).send({ token, user: { name: newUser[0].name, email: newUser[0].email } });

    } catch (err) {
      server.log.error(err);
      return reply.code(500).send({ error: 'Signup failed' });
    }
  });

  // ----------------------------------------------------------------
  // POST /api/auth/login
  // ----------------------------------------------------------------
  server.post('/login', async (req, reply) => {
    // 1. Validate Input
    const parsed = LoginSchema.safeParse(req.body);

    if (!parsed.success) {
      return reply.code(400).send({ 
        error: 'Invalid Input', 
        details: parsed.error.format() 
      });
    }

    const { email, password } = parsed.data;

    try {
      // 2. Find User
      const users = await server.db
        .select()
        .from(clients)
        .where(eq(clients.email, email));

      const user = users[0];

      if (!user || !user.passwordHash) {
        return reply.code(401).send({ error: 'Invalid email or password' });
      }

      // 3. Verify Password
      const validPassword = await bcrypt.compare(password, user.passwordHash);
      if (!validPassword) {
        return reply.code(401).send({ error: 'Invalid email or password' });
      }

      // 4. Generate Token
      const token = server.jwt.sign({ 
        userId: user.id, 
        email: user.email 
      });

      return reply.send({ token, user: { name: user.name, email: user.email } });

    } catch (err) {
      server.log.error(err);
      return reply.code(500).send({ error: 'Login failed' });
    }
  });
};

export default authRoutes;