import postgres from 'postgres';
import { drizzle } from 'drizzle-orm/postgres-js';
import { users, leads, conversations } from './schema';

export type DrizzleDb = ReturnType<typeof drizzle>;

let dbInstance: DrizzleDb | null = null;
let clientInstance: ReturnType<typeof postgres> | null = null;

export async function createDb(): Promise<DrizzleDb> {
  if (dbInstance) return dbInstance;
  const DATABASE_URL = process.env.DATABASE_URL;
  if (!DATABASE_URL) throw new Error('DATABASE_URL not set in environment');

  // create postgres-js client
  const sql = postgres(DATABASE_URL, { ssl: false });
  clientInstance = sql;
  dbInstance = drizzle(sql);
  // Create tables if missing (simple bootstrap). Use drizzle-kit for real migrations.
  await ensureTablesExist(sql);
  return dbInstance;
}

async function ensureTablesExist(sql: ReturnType<typeof postgres>) {
  // users
  await sql`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      name TEXT,
      password_hash TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `;
  // leads
  await sql`
    CREATE TABLE IF NOT EXISTS leads (
      id SERIAL PRIMARY KEY,
      client_id INTEGER NOT NULL,
      name TEXT,
      email TEXT,
      phone TEXT,
      status TEXT DEFAULT 'new',
      metadata JSONB,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `;
  // conversations
  await sql`
    CREATE TABLE IF NOT EXISTS conversations (
      id SERIAL PRIMARY KEY,
      lead_id INTEGER NOT NULL,
      role TEXT,
      content TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `;
}
