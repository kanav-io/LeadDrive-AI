import { FastifyPluginAsync } from 'fastify';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcrypt';
import { clients } from '../db/schema';
import { 
  LoginSchema, 
  SignupSchema,
  ChangePasswordSchema 
} from '../schemas'; // Adjust path if your schema file is elsewhere (e.g. '../../shared/src/schemas')

const authRoutes: FastifyPluginAsync = async (server) => {
  
  // 1. REGISTER
  server.post('/register', async (req, reply) => {
    try {
      const parsed = SignupSchema.safeParse(req.body);
      
      if (!parsed.success) {
        return reply.code(400).send({ 
          error: 'Validation Error', 
          details: parsed.error.format() 
        });
      }

      const { email, password, name } = parsed.data;

      // Check duplicate email
      const existingUser = await server.db.select().from(clients).where(eq(clients.email, email));
      if (existingUser.length > 0) {
        return reply.code(409).send({ error: 'Email already exists' });
      }

      // Hash password & Insert
      const hashedPassword = await bcrypt.hash(password, 10);
      
      const [newClient] = await server.db.insert(clients).values({
        email,
        name,
        passwordHash: hashedPassword,
        companyDetails: { companyName: "My Company", industry: "Tech" }, // Default init
        productDetails: { productName: "My Product", pricingModel: "SaaS" } // Default init
      }).returning();

      // Auto-login (Generate Token)
      const token = server.jwt.sign({ userId: newClient.id, email: newClient.email });

      return reply.code(201).send({ 
        message: 'Registration successful', 
        token,
        user: { id: newClient.id, name: newClient.name, email: newClient.email }
      });

    } catch (err) {
      server.log.error(err);
      return reply.code(500).send({ error: 'Registration failed' });
    }
  });

  // 2. LOGIN
  server.post('/login', async (req, reply) => {
    try {
      const parsed = LoginSchema.safeParse(req.body);
      
      if (!parsed.success) {
        return reply.code(400).send({ error: 'Invalid input', details: parsed.error.format() });
      }

      const { email, password } = parsed.data;

      const user = await server.db.select().from(clients).where(eq(clients.email, email));
      const client = user[0];

      if (!client || !(await bcrypt.compare(password, client.passwordHash))) {
        return reply.code(401).send({ error: 'Invalid email or password' });
      }

      const token = server.jwt.sign({ userId: client.id, email: client.email });

      return reply.send({ 
        message: 'Login successful', 
        token,
        user: { id: client.id, name: client.name, email: client.email }
      });

    } catch (err) {
      server.log.error(err);
      return reply.code(500).send({ error: 'Login failed' });
    }
  });

  // 3. CHANGE PASSWORD (Protected)
  server.put('/change-password', { preHandler: [server.authenticate] }, async (req: any, reply) => {
    
    // Validate using the shared schema
    const parsed = ChangePasswordSchema.safeParse(req.body);
    
    if (!parsed.success) {
      return reply.code(400).send({ 
        error: 'Validation Error', 
        details: parsed.error.format() 
      });
    }

    const { currentPassword, newPassword } = parsed.data;
    const userId = req.user.userId;

    try {
      // Get current user
      const [user] = await server.db.select().from(clients).where(eq(clients.id, userId)).limit(1);
      if (!user) return reply.code(404).send({ error: 'User not found' });

      // Verify OLD Password
      const match = await bcrypt.compare(currentPassword, user.passwordHash);
      if (!match) return reply.code(403).send({ error: 'Current password is incorrect' });

      // Hash NEW Password & Save
      const newHash = await bcrypt.hash(newPassword, 10);
      await server.db.update(clients).set({ passwordHash: newHash }).where(eq(clients.id, userId));

      return reply.send({ success: true, message: 'Password updated successfully' });

    } catch (err) {
      server.log.error(err);
      return reply.code(500).send({ error: 'Internal Server Error' });
    }
  });
};

export default authRoutes;