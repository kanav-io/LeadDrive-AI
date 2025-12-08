import {
  pgTable,
  serial,
  text,
  timestamp,
  jsonb,
  integer,
  unique,
  varchar
} from 'drizzle-orm/pg-core';

import type { InferSelectModel, InferInsertModel } from 'drizzle-orm';

/**
 * Clients table
 * Constraint: Unique combination of (email, name)
 */
export const clients = pgTable('clients', {
  id: serial('id').primaryKey(),
  email: text('email').notNull(),
  name: text('name').notNull(),
  passwordHash: text('password_hash').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
  productDetails: jsonb('product_details').$type<Record<string, unknown> | null>(),
  companyDetails: jsonb('company_details').$type<Record<string, unknown> | null>(),
  agentConfig: jsonb('agent_config').$type<Record<string, unknown> | null>(), 
  profile: jsonb('profile').$type<Record<string, unknown> | null>(),
  integrations: jsonb('integrations').$type<Record<string, unknown> | null>()
}, (table) => {
  return {
    uniqueEmailName: unique('uniq_client_email_name').on(table.email, table.name),
  };
});

/**
 * Leads table.
 * Constraint: Unique combination of (clientId, leadSerial)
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
  status: text('status').default('New'),
  createdAt: timestamp('created_at').defaultNow()
}, (table) => {
  return {
    uniqueClientSerial: unique('uniq_client_lead_serial').on(table.clientId, table.leadSerial),
  };
});

/**
 * Messages table
 * Constraint: Unique combination of (leadId, seq)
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

/* TYPE HELPERS */
export type Client = InferSelectModel<typeof clients>;
export type NewClient = InferInsertModel<typeof clients>;

export type Lead = InferSelectModel<typeof leads>;
export type NewLead = InferInsertModel<typeof leads>;

export type Message = InferSelectModel<typeof messages>;
export type NewMessage = InferInsertModel<typeof messages>;