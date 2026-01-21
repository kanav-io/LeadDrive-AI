import { FastifyPluginAsync } from 'fastify';
import { eq, and } from 'drizzle-orm';
import { type DrizzleDb } from '../db';
import bcrypt from 'bcrypt';
import crypto from 'crypto';
import { clients, pendingRegistrations, passwordResets } from '../db/schema';
import {
  LoginSchema,
  SignupSchema,
  ChangePasswordSchema,
  VerifyEmailSchema,
  ForgotPasswordRequestSchema, 
  VerifyResetOtpSchema,        
  ResetPasswordSchema
} from '../schemas';
import { sendOtpEmail, sendPasswordResetSuccessEmail } from '../utils/email';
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

  // STEP 1: Request OTP
  server.post('/forgot-password', async (req, reply) => {
    try {
      const parsed = ForgotPasswordRequestSchema.safeParse(req.body);
      if (!parsed.success) return reply.code(400).send({ error: 'Invalid email', details: parsed.error.format() });

      const { email } = parsed.data;

      // 1. Check if user actually exists
      const user = await server.db.select().from(clients).where(eq(clients.email, email)).limit(1);
      
      // If user DOES exist, generate OTP. If not, do nothing (security best practice).
      if (user.length > 0) {
        const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
        const otpExpires = new Date(Date.now() + 5 * 60 * 1000); // 5 mins

        // Upsert into password_resets
        await server.db.insert(passwordResets)
          .values({
            email,
            otp: otpCode,
            otpExpiry: otpExpires,
            resetToken: null, 
            resetTokenExpiry: null
          })
          .onConflictDoUpdate({
            target: passwordResets.email,
            set: {
              otp: otpCode,
              otpExpiry: otpExpires,
              resetToken: null, // Critical: Invalidate old tokens
              resetTokenExpiry: null
            }
          });

        await sendOtpEmail(email, otpCode);
      }

      // Always return success so hackers can't enumerate emails
      return reply.code(200).send({ message: 'If an account exists, an OTP has been sent.' });

    } catch (err) {
      server.log.error(err);
      return reply.code(500).send({ error: 'Internal error processing request' });
    }
  });

  // STEP 2: Verify OTP & Exchange for Token
  server.post('/verify-reset-otp', async (req, reply) => {
    try {
      const parsed = VerifyResetOtpSchema.safeParse(req.body);
      if (!parsed.success) return reply.code(400).send({ error: 'Validation Error' });

      const { email, otp } = parsed.data;

      // Find record with matching Email AND OTP
      const record = await server.db.select()
        .from(passwordResets)
        .where(and(
          eq(passwordResets.email, email),
          eq(passwordResets.otp, otp)
        ))
        .limit(1);

      if (record.length === 0) {
        return reply.code(400).send({ error: 'Invalid or expired OTP' });
      }

      const resetRequest = record[0];

      // Check OTP Expiry
      if (!resetRequest.otpExpiry || new Date() > resetRequest.otpExpiry) {
        return reply.code(400).send({ error: 'OTP has expired' });
      }

      // Generate Secure Token (The "Ticket")
      const resetToken = crypto.randomBytes(32).toString('hex');
      const tokenExpiry = new Date(Date.now() + 5 * 60 * 1000); // 5 mins

      // Update DB: Clear OTP, Set Token
      await server.db.update(passwordResets)
        .set({
          otp: null, // Burn the OTP
          otpExpiry: null,
          resetToken: resetToken,
          resetTokenExpiry: tokenExpiry
        })
        .where(eq(passwordResets.email, email));

      // Return Token to Frontend
      return reply.code(200).send({
        message: 'OTP Verified',
        resetToken: resetToken 
      });

    } catch (err) {
      server.log.error(err);
      return reply.code(500).send({ error: 'Verification failed' });
    }
  });

  // STEP 3: Reset Password (using Token)
  server.post('/reset-password', async (req, reply) => {
    try {
      const parsed = ResetPasswordSchema.safeParse(req.body);
      if (!parsed.success) return reply.code(400).send({ error: 'Validation Error', details: parsed.error.format() });

      const { resetToken, newPassword } = parsed.data;

      // Find record by Token
      const record = await server.db.select()
        .from(passwordResets)
        .where(eq(passwordResets.resetToken, resetToken))
        .limit(1);

      if (record.length === 0) {
        return reply.code(400).send({ error: 'Invalid reset token' });
      }

      const resetRequest = record[0];

      // Check Token Expiry
      if (!resetRequest.resetTokenExpiry || new Date() > resetRequest.resetTokenExpiry) {
        return reply.code(400).send({ error: 'Reset token has expired. Please start over.' });
      }

      const userEmail = resetRequest.email;
      const newHash = await bcrypt.hash(newPassword, 10);

      // TRANSACTION: Update User & Cleanup
      await server.db.transaction(async (tx: DrizzleDb) => {
        await tx.update(clients)
          .set({ passwordHash: newHash })
          .where(eq(clients.email, userEmail));

        await tx.delete(passwordResets)
          .where(eq(passwordResets.email, userEmail));
      });

      // Send Success Email (fire and forget)
      if (typeof sendPasswordResetSuccessEmail === 'function') {
         sendPasswordResetSuccessEmail(userEmail).catch((err : any) => server.log.error('Failed to send success email', err));
      }

      return reply.code(200).send({ success: true, message: 'Password reset successfully.' });

    } catch (err) {
      server.log.error(err);
      return reply.code(500).send({ error: 'Password reset failed' });
    }
  });

};

export default authRoutes;