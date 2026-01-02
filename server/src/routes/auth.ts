import { FastifyPluginAsync } from 'fastify';
import { eq } from 'drizzle-orm';
import { type DrizzleDb } from '../db';
import bcrypt from 'bcrypt';
import { clients, pendingRegistrations } from '../db/schema';
import {
  LoginSchema,
  SignupSchema,
  ChangePasswordSchema,
  VerifyEmailSchema
} from '../schemas';
import { sendOtpEmail } from '../utils/email';
import { Console } from 'console';

const authRoutes: FastifyPluginAsync = async (server) => {

  server.post('/signup', async (req, reply) => {
    try {
      const parsed = SignupSchema.safeParse(req.body);

      if (!parsed.success) {
        return reply.code(400).send({
          error: 'Validation Error',
          details: parsed.error.format()
        });
      }

      const { email, password, name } = parsed.data;

      const existingUser = await server.db.select()
        .from(clients)
        .where(eq(clients.email, email))
        .limit(1);

      if (existingUser.length > 0) {
        return reply.code(409).send({ error: 'Email already exists' });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
      const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);

      await server.db.insert(pendingRegistrations)
        .values({
          name,
          email,
          passwordHash: hashedPassword,
          code: otpCode,
          expiresAt: otpExpiresAt
        })
        .onConflictDoUpdate({
          target: pendingRegistrations.email,
          set: {
            code: otpCode,
            expiresAt: otpExpiresAt,
            passwordHash: hashedPassword,
            name: name
          }
        });


      const emailSent = await sendOtpEmail(email, otpCode);

      if (!emailSent) {
        server.log.error(`Failed to send OTP email to ${email}`);

        return reply.code(500).send({ 
          error: 'Unable to send OTP. Verify email and try again.' 
        });
      }

      return reply.code(200).send({
        message: 'Verification code sent',
        step: 'otp',
        email: email
      });

    } catch (err) {
      server.log.error(err);
      return reply.code(500).send({ error: 'Sign Up Failed!' });
    }
  });

  server.post('/verify', async (req, reply) => {
    try {
      const parsed = VerifyEmailSchema.safeParse(req.body);

      if (!parsed.success) {
        return reply.code(400).send({
          error: 'Validation Error',
          details: parsed.error.format()
        });
      }

      const { email, otp } = parsed.data;

      const pendingRows = await server.db.select()
        .from(pendingRegistrations)
        .where(eq(pendingRegistrations.email, email))
        .limit(1);

      const pendingUser = pendingRows[0];

      if (!pendingUser) {
        return reply.code(400).send({ error: 'Invalid verification request.' });
      }

      if (new Date() > pendingUser.expiresAt) {
        return reply.code(400).send({ error: 'Verification code has expired.' });
      }

      if (pendingUser.code !== otp) {
        return reply.code(400).send({ error: 'Invalid verification code.' });
      }

      await server.db.transaction(async (tx: DrizzleDb) => {
        // A. Create Real User
        await tx.insert(clients).values({
          email: pendingUser.email,
          name: pendingUser.name,
          passwordHash: pendingUser.passwordHash,

          profile: {
            fullName: pendingUser.name,
            email: pendingUser.email
          }

        });
        await tx.delete(pendingRegistrations)
          .where(eq(pendingRegistrations.email, email));
      });

      return reply.code(200).send({
        message: 'Account verified successfully. Please log in.'
      });

    } catch (err) {
      server.log.error(err);
      return reply.code(500).send({ error: 'Verification failed' });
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