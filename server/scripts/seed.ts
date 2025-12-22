import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import bcrypt from 'bcrypt';
import * as schema from '../src/db/schema'; 
import 'dotenv/config';

// --- CONFIGURATION ---
const DB_URL = process.env.DATABASE_URL;
if (!DB_URL) throw new Error("DATABASE_URL is missing in .env");

// --- DATA GENERATORS ---
const FIRST_NAMES = ["James", "Mary", "Robert", "Patricia", "John", "Jennifer", "Michael", "Linda", "David", "Elizabeth", "William", "Barbara", "Richard", "Susan", "Joseph", "Jessica", "Thomas", "Sarah", "Charles", "Karen"];
const LAST_NAMES = ["Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Rodriguez", "Martinez", "Hernandez", "Lopez", "Gonzalez", "Wilson", "Anderson"];
const DOMAINS = ["gmail.com", "yahoo.com", "outlook.com", "company.net", "tech.io", "biz.org"];
const PLATFORMS = ["whatsapp", "email", "sms", "telegram"];
const STATUSES = ["New", "Contacted", "Responded", "Qualified", "Closed"];

const SALES_SCRIPTS = [
  { agent: "Hi {name}, I saw you were interested in Engagio. Do you have 5 mins?", lead: "Yes, I'm actually looking for automation." },
  { agent: "Hello {name}, checking in on your trial.", lead: "I haven't had time yet, maybe next week?" },
  { agent: "Are you still looking for a solution?", lead: "No, we went with a competitor." },
  { agent: "Great news! We have a discount for you.", lead: "Oh really? How much?" },
];

function random(arr: any[]) { return arr[Math.floor(Math.random() * arr.length)]; }
function randomPhone() { return `+1${Math.floor(Math.random() * 9000000000 + 1000000000)}`; }

async function main() {
  console.log("🌱 Starting Lightweight Seed Process for Engagio.ai...");
  
  // 1. SSL CONNECTION (Required for Render)
  const client = postgres(DB_URL as string, { 
    ssl: 'require' 
  });
  const db = drizzle(client, { schema });

  // 2. CLEANUP
  console.log("🧹 Clearing existing data...");
  try {
    await db.delete(schema.messages);
    await db.delete(schema.leads);
    await db.delete(schema.clients);
    console.log("   ✓ Data cleared");
  } catch (err) {
    console.warn("   ⚠️ Warning: Could not clear data (tables might be missing).", err);
  }

  // 3. CREATE SINGLE CLIENT
  console.log("👤 Creating Admin Client...");
  const hashedPassword = await bcrypt.hash("password123**", 10);
  
  type ClientInsert = typeof schema.clients.$inferInsert;
  const clientsData: ClientInsert[] = [];

  // ONLY 1 CLIENT (Saves Space)
  clientsData.push({
    email: "demo@kwalify.ai",
    name: "Demo Admin", 
    passwordHash: hashedPassword,
    companyDetails: { companyName: "Kwalify Demo", industry: "SaaS" },
    productDetails: { productName: "AI Sales Agent", pricingModel: "Subscription" }
  });

  const insertedClients = await db.insert(schema.clients).values(clientsData).returning();
  
  // 4. CREATE LEADS & MESSAGES
  console.log("📋 Creating Leads & Chats...");
  
  type MessageInsert = typeof schema.messages.$inferInsert;
  const allMessages: MessageInsert[] = [];

  // Generate 50 Leads for the single client
  for (const client of insertedClients) {
    for (let i = 0; i < 50; i++) {
      const fn = random(FIRST_NAMES);
      const ln = random(LAST_NAMES);
      const status = random(STATUSES);
      const platform = random(PLATFORMS);
      const hasContact = Math.random() > 0.1; 

      const currentSerial = i + 1;

      // Prepare Lead
      const lead = {
        clientId: client.id,
        leadName: `${fn} ${ln}`,
        leadSerial: currentSerial,
        status: status as any,
        platform: platform as any,
        leadContact: {
          email: hasContact && platform !== 'sms' ? `${fn.toLowerCase()}${i}@${random(DOMAINS)}` : "",
          phone: hasContact && platform !== 'email' ? randomPhone() : ""
        },
        createdAt: new Date(Date.now() - Math.floor(Math.random() * 1000000000))
      };

      const [insertedLead] = await db.insert(schema.leads).values(lead).returning();
      
      // GENERATE CHAT HISTORY (40% chance)
      if (Math.random() > 0.6) {
        const script = random(SALES_SCRIPTS);
        const baseTime = new Date(insertedLead.createdAt!).getTime();
        
        allMessages.push({
          leadId: insertedLead.id,
          role: 'agent',
          content: script.agent.replace("{name}", fn),
          platform: platform as any,
          seq: 1,
          createdAt: new Date(baseTime + 60000)
        });

        allMessages.push({
          leadId: insertedLead.id,
          role: 'lead',
          content: script.lead,
          platform: platform as any,
          seq: 2,
          createdAt: new Date(baseTime + 120000)
        });

        if (Math.random() > 0.5) {
           allMessages.push({
            leadId: insertedLead.id,
            role: 'agent',
            content: "Understood. Let me know if things change!",
            platform: platform as any,
            seq: 3,
            createdAt: new Date(baseTime + 300000)
          });
        }
      }
    }
  }

  // Bulk Insert Messages
  if (allMessages.length > 0) {
    const chunkSize = 1000;
    for (let i = 0; i < allMessages.length; i += chunkSize) {
      await db.insert(schema.messages).values(allMessages.slice(i, i + chunkSize));
    }
  }

  console.log("\n------------------------------------------------");
  console.log("🎉 SEEDING COMPLETE (Lightweight Mode)");
  console.log("------------------------------------------------");
  console.log(`✅ Clients:  ${insertedClients.length}`);
  console.log(`✅ Leads:    50`);
  console.log(`✅ Messages: ${allMessages.length}`);
  console.log("------------------------------------------------");
  console.log("Login with:");
  console.log("📧 Email:    demo@kwalify.ai");
  console.log("🔑 Password: password123**");
  console.log("------------------------------------------------");

  await client.end();
  process.exit(0);
}

main().catch((err) => {
  console.error("❌ Seed failed:", err);
  process.exit(1);
});