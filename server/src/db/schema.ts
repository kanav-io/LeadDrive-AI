import {
  pgTable,
  serial,
  text,
  timestamp,
  jsonb,
  integer,
  unique,
  varchar,
  vector, 
  index   
} from 'drizzle-orm/pg-core';

import { sql } from 'drizzle-orm'; 
import type { InferSelectModel, InferInsertModel } from 'drizzle-orm';

/**
 * Clients table
 */
export const clients = pgTable('clients', {
  id: serial('id').primaryKey(),
  email: text('email').notNull().unique(), 
  name: text('name').notNull(),
  passwordHash: text('password_hash').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
  credits: integer('credits').default(0).notNull(),
  details: jsonb('details').$type<Record<string, unknown> | null>(),
  agentConfig: jsonb('agent_config').$type<Record<string, unknown> | null>(), 
  profile: jsonb('profile').$type<Record<string, unknown> | null>(),
  integrations: jsonb('integrations').$type<Record<string, unknown> | null>()
}); 

/**
 * Knowledge Base Table
 */
export const knowledgeBase = pgTable('knowledge_base', {
  id: serial('id').primaryKey(),
  clientId: integer('client_id').notNull().references(() => clients.id, { onDelete: 'cascade' }),
  content: text('content').notNull(),
  sourceType: varchar('source_type', { length: 50 }).notNull(),
  sourceName: text('source_name').notNull(),
  embedding: vector('embedding', { dimensions: 768 }),
  metadata: jsonb('metadata'),
  createdAt: timestamp('created_at').defaultNow()
}, (table) => ({
  embeddingIndex: index('embedding_index').using('hnsw', table.embedding.op('vector_cosine_ops'))
}));

/**
 * Leads table.
 */
export const leads = pgTable('leads', {
  id: serial('id').primaryKey(),
  clientId: integer('client_id').notNull().references(() => clients.id),
  leadSerial: integer('lead_serial').notNull(),
  leadName: text('lead_name').notNull(),
  leadContact: jsonb('lead_contact').$type<{
    email?: string;
    phone?: string;
    [key: string]: any;
  } | null>(),
  platform: varchar('platform', { length: 20 }).default('whatsapp').notNull(),
  source: text('source').default('manual').notNull(),
  status: text('status').default('New'),
  unlockedUntil: timestamp('unlocked_until'),
  createdAt: timestamp('created_at').defaultNow()
}, (table) => {
  return {
    uniqueClientSerial: unique('uniq_client_lead_serial').on(table.clientId, table.leadSerial),
  };
});

/**
 * Messages table
 */
export const messages = pgTable('messages', {
  id: serial('id').primaryKey(),
  leadId: integer('lead_id').notNull().references(() => leads.id),
  seq: integer('seq').notNull(),
  role: text('role').notNull(), // 'agent' | 'lead'
  content: text('content'),
  platform: varchar('platform', { length: 20 }).default('whatsapp').notNull(),
  createdAt: timestamp('created_at').defaultNow()
}, (table) => {
  return {
    uniqueLeadSeq: unique('uniq_lead_seq').on(table.leadId, table.seq),
  };
});

/**
 * Registerations table
 */
export const pendingRegistrations = pgTable('pending_registrations', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(), 
  passwordHash: text('password_hash').notNull(),
  code: text('code').notNull(),
  expiresAt: timestamp('expires_at').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

export const passwordResets = pgTable('password_resets', {
  id: serial('id').primaryKey(),
  email: text('email').notNull().unique(),
  otp: text('otp'),                    
  otpExpiry: timestamp('otp_expiry'),
  resetToken: text('reset_token'),      
  resetTokenExpiry: timestamp('reset_token_expiry'),
  createdAt: timestamp('created_at').defaultNow()
});

/* TYPE HELPERS */
export type Client = InferSelectModel<typeof clients>;
export type NewClient = InferInsertModel<typeof clients>;

export type KnowledgeBaseItem = InferSelectModel<typeof knowledgeBase>;
export type NewKnowledgeBaseItem = InferInsertModel<typeof knowledgeBase>;

export type Lead = InferSelectModel<typeof leads>;
export type NewLead = InferInsertModel<typeof leads>;

export type Message = InferSelectModel<typeof messages>;
export type NewMessage = InferInsertModel<typeof messages>;

export type PendingRegistration = InferSelectModel<typeof pendingRegistrations>;
export type NewPendingRegistration = InferInsertModel<typeof pendingRegistrations>;

export type PasswordReset = InferSelectModel<typeof passwordResets>;
export type NewPasswordReset = InferInsertModel<typeof passwordResets>;