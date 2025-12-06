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

  const DATABASE_URL = process.env.DATABASE_URL;
  if (!DATABASE_URL) throw new Error('DATABASE_URL not set in environment');

  // create postgres-js client
  const sql = postgres(DATABASE_URL, { ssl: false });
  sqlClient = sql;

  // create drizzle instance
  dbInstance = drizzle(sql);

  // bootstrap schema (for development).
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
  // 1. clients table
  await sql`
    CREATE TABLE IF NOT EXISTS clients (
      id SERIAL PRIMARY KEY,
      email TEXT NOT NULL,
      name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      product_details JSONB,
      company_details JSONB,
      settings JSONB,
      CONSTRAINT uniq_client_email_name UNIQUE (email, name)
    );
  `;

  // 2. leads table (UPDATED)
  // We added 'NOT NULL' to lead_serial and a UNIQUE constraint.
  await sql`
    CREATE TABLE IF NOT EXISTS leads (
      id SERIAL PRIMARY KEY,
      client_id INTEGER NOT NULL,
      lead_serial INTEGER NOT NULL,
      lead_name TEXT,
      lead_contact JSONB,
      status TEXT DEFAULT 'new',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      -- This line creates your custom logic: 
      -- The combination of client_id + lead_serial must be unique.
      UNIQUE (client_id, lead_serial) 
    );
  `;

  // 3. messages table
  // Note: We still link to leads(id) because it's cleaner for foreign keys.
  await sql`
    CREATE TABLE IF NOT EXISTS messages (
      id SERIAL PRIMARY KEY,
      lead_id INTEGER NOT NULL,
      seq INTEGER NOT NULL,
      role TEXT NOT NULL,
      content TEXT,
      metadata JSONB,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UNIQUE (lead_id, seq)
    );
  `;

  // 4. Foreign Keys
  await sql`
    DO $do$ BEGIN
      IF NOT EXISTS (
        SELECT 1
        FROM information_schema.table_constraints tc
        WHERE tc.constraint_type = 'FOREIGN KEY'
          AND tc.constraint_name = 'fk_leads_client'
      ) THEN
        ALTER TABLE leads
          ADD CONSTRAINT fk_leads_client
          FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE CASCADE;
      END IF;

      IF NOT EXISTS (
        SELECT 1
        FROM information_schema.table_constraints tc
        WHERE tc.constraint_type = 'FOREIGN KEY'
          AND tc.constraint_name = 'fk_messages_lead'
      ) THEN
        ALTER TABLE messages
          ADD CONSTRAINT fk_messages_lead
          FOREIGN KEY (lead_id) REFERENCES leads(id) ON DELETE CASCADE;
      END IF;
    END $do$;
  `;

  // 5. Indexes
  await sql`CREATE INDEX IF NOT EXISTS idx_leads_client_id ON leads(client_id);`;
  // This index helps look up the max serial for a client quickly
  await sql`CREATE INDEX IF NOT EXISTS idx_leads_client_serial ON leads(client_id, lead_serial DESC);`; 
  await sql`CREATE INDEX IF NOT EXISTS idx_messages_lead_seq ON messages(lead_id, seq DESC);`;
}
