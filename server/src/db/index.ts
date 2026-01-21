import postgres from 'postgres';
import { drizzle } from 'drizzle-orm/postgres-js';
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';

export type DrizzleDb = PostgresJsDatabase;

let dbInstance: DrizzleDb | null = null;
let sqlClient: ReturnType<typeof postgres> | null = null;

/**
 * Initialize and return the Drizzle DB instance (singleton).
 * Call this once during app startup.
 */
export async function createDb(): Promise<DrizzleDb> {
  if (dbInstance) return dbInstance;

  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) throw new Error('DATABASE_URL not set in environment');

  const isProduction = process.env.NODE_ENV === 'production';
  const isLocalHost = databaseUrl.includes('localhost') || databaseUrl.includes('127.0.0.1');

  const sslConfig = (isProduction || !isLocalHost) 
    ? { rejectUnauthorized: false } 
    : false;

  const sql = postgres(databaseUrl, { 
    ssl: sslConfig, 
    max: 1 
  });
  
  sqlClient = sql;

  dbInstance = drizzle(sql);

  await ensureTablesExist(sql);

  return dbInstance;
}

/**
 * Return the initialized Drizzle DB instance.
 */
export function getDb(): DrizzleDb {
  if (!dbInstance) throw new Error('DB not initialized. Call createDb() first.');
  return dbInstance;
}

/**
 * Return raw postgres-js client.
 */
export function getSqlClient() {
  if (!sqlClient) throw new Error('SQL client not initialized. Call createDb() first.');
  return sqlClient;
}

/**
 * Close DB connections.
 */
export async function closeDb() {
  if (sqlClient) {
    await sqlClient.end({ timeout: 5_000 });
    sqlClient = null;
    dbInstance = null;
  }
}

/* --------- Internal: ensure tables exist (simple bootstrap) --------- */
async function ensureTablesExist(sql: ReturnType<typeof postgres>) {

  // 0. ENABLE VECTOR EXTENSION
  await sql`CREATE EXTENSION IF NOT EXISTS vector;`;

  // 1. CLIENTS TABLE
  await sql`
    CREATE TABLE IF NOT EXISTS clients (
      id SERIAL PRIMARY KEY,
      email TEXT NOT NULL,
      name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      credits INTEGER NOT NULL DEFAULT 0,
      details JSONB,
      agent_config JSONB,
      profile JSONB,
      integrations JSONB,
      CONSTRAINT uniq_client_email UNIQUE (email)
    );
  `;

  // 2. LEADS TABLE
  await sql`
  CREATE TABLE IF NOT EXISTS leads (
    id SERIAL PRIMARY KEY,
    client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    lead_serial INTEGER NOT NULL,
    lead_name TEXT NOT NULL,
    lead_contact JSONB ,
    platform VARCHAR(20) NOT NULL DEFAULT 'whatsapp',
    source TEXT NOT NULL DEFAULT 'outbound',
    status TEXT DEFAULT 'New',
    unlocked_until TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uniq_client_lead_serial UNIQUE (client_id, lead_serial)
  );
`;

  // 3. MESSAGES TABLE
  await sql`
    CREATE TABLE IF NOT EXISTS messages (
      id SERIAL PRIMARY KEY,
      lead_id INTEGER NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
      seq INTEGER NOT NULL,
      role TEXT NOT NULL,
      platform VARCHAR(20) NOT NULL,
      content TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT uniq_lead_seq UNIQUE (lead_id, seq)
    );
  `;

  // 4. PENDING REGISTRATIONS
  await sql`
    CREATE TABLE IF NOT EXISTS pending_registrations (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      code TEXT NOT NULL, 
      expires_at TIMESTAMP NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT uniq_pending_email UNIQUE (email)
    );
  `;

  // 5. NEW: KNOWLEDGE BASE (Vectors)
  await sql`
    CREATE TABLE IF NOT EXISTS knowledge_base (
      id SERIAL PRIMARY KEY,
      client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
      content TEXT NOT NULL,
      source_type VARCHAR(50) NOT NULL, -- 'pdf' or 'web'
      source_name TEXT NOT NULL,        -- filename or URL
      embedding vector(768),            -- Gemini Embedding dimensions
      metadata JSONB,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS password_resets (
      id SERIAL PRIMARY KEY,
      email TEXT NOT NULL,
      otp TEXT,                     
      otp_expiry TIMESTAMP,         
      reset_token TEXT,             
      reset_token_expiry TIMESTAMP,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT uniq_reset_email UNIQUE (email)
    );
  `;

  // 6. INDEXES
  await sql`CREATE INDEX IF NOT EXISTS idx_leads_client_id ON leads(client_id);`;
  await sql`CREATE INDEX IF NOT EXISTS idx_leads_client_serial ON leads(client_id, lead_serial DESC);`;
  await sql`CREATE INDEX IF NOT EXISTS idx_messages_lead_seq ON messages(lead_id, seq DESC);`;
  
  // New HNSW Index for fast AI Search
  await sql`CREATE INDEX IF NOT EXISTS idx_knowledge_embedding ON knowledge_base USING hnsw (embedding vector_cosine_ops);`;
}