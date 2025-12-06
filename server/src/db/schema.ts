import {
  pgTable,
  serial,
  text,
  timestamp,
  jsonb,
  integer,
  unique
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
  settings: jsonb('settings').$type<Record<string, unknown> | null>()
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
  leadName: text('lead_name'),
  leadContact: jsonb('lead_contact').$type<Record<string, unknown> | null>(),
  status: text('status').default('new'),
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
  role: text('role').notNull(), // 'agent' | 'lead' | 'system'
  content: text('content'),
  metadata: jsonb('metadata').$type<Record<string, unknown> | null>(),
  createdAt: timestamp('created_at').defaultNow()
}, (table) => {
  return {
    uniqueLeadSeq: unique('uniq_lead_seq').on(table.leadId, table.seq),
  };
});

/* TYPE HELPERS 
   - InferSelectModel: The type returned when querying the DB (includes all fields).
   - InferInsertModel: The type used when inserting (optional fields like ID/defaults are marked optional).
*/

export type Client = InferSelectModel<typeof clients>;
export type NewClient = InferInsertModel<typeof clients>;

export type Lead = InferSelectModel<typeof leads>;
export type NewLead = InferInsertModel<typeof leads>;

export type Message = InferSelectModel<typeof messages>;
export type NewMessage = InferInsertModel<typeof messages>;