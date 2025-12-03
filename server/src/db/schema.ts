import {
    pgTable,
    serial,
    text,
    timestamp,
    jsonb,
    integer
  } from 'drizzle-orm/pg-core';
  
  export const users = pgTable('users', {
    id: serial('id').primaryKey(),
    email: text('email').notNull().unique(),
    name: text('name'),
    passwordHash: text('password_hash').notNull(),
    createdAt: timestamp('created_at').defaultNow()
  });
  
  export const leads = pgTable('leads', {
    id: serial('id').primaryKey(),
    clientId: integer('client_id').notNull(),
    name: text('name'),
    email: text('email'),
    phone: text('phone'),
    status: text('status').default('new'),
    metadata: jsonb('metadata'),
    createdAt: timestamp('created_at').defaultNow()
  });
  
  export const conversations = pgTable('conversations', {
    id: serial('id').primaryKey(),
    leadId: integer('lead_id').notNull(),
    role: text('role'), // 'agent' | 'client' | 'system'
    content: text('content'),
    createdAt: timestamp('created_at').defaultNow()
  });
  