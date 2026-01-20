import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import bcrypt from 'bcrypt';
import * as schema from '../src/db/schema'; 
import 'dotenv/config';

// --- CONFIGURATION ---
const DB_URL = process.env.DATABASE_URL;
if (!DB_URL) throw new Error("DATABASE_URL is missing in .env");

// --- MODERN INDIAN FIRST NAMES (Simple & Easy) ---
const MODERN_NAMES = [
  "Kabir", "Aryan", "Vivaan", "Advait", "Reyansh", 
  "Ishaan", "Dhruv", "Arjun", "Ayaan", "Vihaan",
  "Zara", "Myra", "Anaya", "Sannpx drizzle-kit pusha", "Kiara",
  "Riya", "Diya", "Isha", "Tara", "Nia",
  "Rohan", "Karan", "Simran", "Pooja", "Rahul",
  "Sam", "Sid", "Yash", "Dev", "Neil"
];

const PLATFORMS = ["whatsapp", "telegram", "instagram"];
const STATUSES = ["New", "Active", "Responded", "Closed", "Follow Up"];

// Natural Hinglish / Indian Chat Scripts
const CHAT_SCRIPTS = [
  { 
    agent: "Hi {name}, welcome to Kwalify. How can we help you today?", 
    lead: "Hi, I need info about your pricing.",
    agent_reply: "Sure! Our plans start at ₹999/month. Shall I send the brochure?",
    lead_reply: "Yes please, send kar do." 
  },
  { 
    agent: "Hello {name}! Saw you visited our page.", 
    lead: "Haan, I was looking for AI automation.",
    agent_reply: "Great! We can automate your WhatsApp replies instantly.",
    lead_reply: "Nice. Is there a free trial?" 
  },
  { 
    agent: "Hi {name}, checking in regarding your query.", 
    lead: "Not interested right now.",
    agent_reply: "No problem! Let us know if you change your mind.",
    lead_reply: "Sure, thanks." 
  },
  { 
    agent: "Hey {name}, quick question about your requirements.", 
    lead: "Call me later please.",
    agent_reply: "Sure, what time works for you?",
    lead_reply: "Around 6 PM." 
  }
];

function random(arr: any[]) { return arr[Math.floor(Math.random() * arr.length)]; }

// Random Date within last 3 months (90 days)
function randomDatePast90Days() {
  const today = new Date();
  const past90 = new Date();
  past90.setDate(today.getDate() - 90);
  return new Date(past90.getTime() + Math.random() * (today.getTime() - past90.getTime()));
}

// Generate random Indian mobile number
function randomPhone() { return `91${Math.floor(Math.random() * 9000000000 + 1000000000)}`; }

async function main() {
  console.log("🌱 Starting Seed Process for Kwalify...");
  
  // 1. DB CONNECTION
  const client = postgres(DB_URL as string, { prepare: false });
  const db = drizzle(client, { schema });

  // 2. CLEANUP
  console.log("🧹 Clearing existing data...");
  try {
    await db.delete(schema.messages);
    await db.delete(schema.leads);
    await db.delete(schema.clients);
    console.log("   ✓ Tables cleared.");
  } catch (err) {
    console.warn("   ⚠️ Cleanup warning:", err);
  }

  // 3. CREATE ADMIN CLIENT
  console.log("👤 Creating Admin: admin@kwalify.in ...");
  const hashedPassword = await bcrypt.hash("admin123", 10);
  
  const [adminClient] = await db.insert(schema.clients).values({
    name: "Demo Admin",
    email: "admin@kwalify.in",
    passwordHash: hashedPassword,
    credits: 1000000, 
    details: { 
      businessName: "Kwalify HQ", 
      industry: "SaaS", 
      website: "https://kwalify.in" 
    },
    agentConfig: { 
      botName: "Kwalify Bot", 
      goal: "Convert leads" 
    },
    integrations: {},
    createdAt: new Date()
  }).returning();

  // 4. CREATE 100 LEADS
  console.log("📋 Generating 100 Leads with History...");
  
  const allMessages: any[] = [];
  const TOTAL_LEADS = 100;

  for (let i = 0; i < TOTAL_LEADS; i++) {
    const name = random(MODERN_NAMES);
    const platform = random(PLATFORMS);
    const status = random(STATUSES);
    const leadSerial = i + 1;
    const createdAt = randomDatePast90Days(); // Random date in last 3 months

    // Construct Platform Specific Contact Info
    let contactInfo = {};
    let contactId = "";

    if (platform === 'whatsapp') {
      contactId = randomPhone();
      contactInfo = { phone: contactId };
    } else if (platform === 'telegram') {
      contactId = `${Math.floor(Math.random() * 1000000)}`;
      contactInfo = { telegramId: contactId, username: name.toLowerCase() };
    } else if (platform === 'instagram') {
      contactId = `${Math.floor(Math.random() * 1000000)}`;
      contactInfo = { instagramId: contactId, username: `@${name.toLowerCase()}_official` };
    }

    // Insert Lead
    const [insertedLead] = await db.insert(schema.leads).values({
      clientId: adminClient.id,
      leadName: name,
      leadSerial: leadSerial,
      status: status,
      platform: platform,
      source: "inbound", 
      leadContact: contactInfo, 
      createdAt: createdAt
    }).returning();

    // 60% Chance to have chat history
    if (Math.random() > 0.4) {
      const script = random(CHAT_SCRIPTS);
      // Start chat shortly after lead creation
      const baseTime = new Date(createdAt.getTime() + 1000 * 60 * 5); 

      // Msg 1: Agent
      allMessages.push({
        leadId: insertedLead.id,
        role: 'agent',
        content: script.agent.replace("{name}", name),
        platform: platform,
        seq: 1,
        createdAt: baseTime
      });

      // Msg 2: Lead (2 mins later)
      allMessages.push({
        leadId: insertedLead.id,
        role: 'lead',
        content: script.lead,
        platform: platform,
        seq: 2,
        createdAt: new Date(baseTime.getTime() + 1000 * 60 * 2)
      });

      // Msg 3: Agent Reply (50% chance, 5 mins later)
      if (Math.random() > 0.5) {
        allMessages.push({
          leadId: insertedLead.id,
          role: 'agent',
          content: script.agent_reply,
          platform: platform,
          seq: 3,
          createdAt: new Date(baseTime.getTime() + 1000 * 60 * 7)
        });
      }
      
      // Msg 4: Lead Reply (50% chance, 10 mins later)
      if (Math.random() > 0.5) {
        allMessages.push({
          leadId: insertedLead.id,
          role: 'lead',
          content: script.lead_reply,
          platform: platform,
          seq: 4,
          createdAt: new Date(baseTime.getTime() + 1000 * 60 * 17)
        });
      }
    }
  }

  // Bulk Insert Messages (Chunks of 1000 to be safe)
  if (allMessages.length > 0) {
    const chunkSize = 1000;
    for (let i = 0; i < allMessages.length; i += chunkSize) {
      await db.insert(schema.messages).values(allMessages.slice(i, i + chunkSize));
    }
  }

  console.log("\n------------------------------------------------");
  console.log("🎉 SEEDING COMPLETE");
  console.log("------------------------------------------------");
  console.log(`✅ Admin:     admin@kwalify.in`);
  console.log(`✅ Leads:     ${TOTAL_LEADS}`);
  console.log(`✅ Chats:     ${allMessages.length} messages`);
  console.log(`✅ Timeframe: Past 3 Months`);
  console.log("------------------------------------------------");

  await client.end();
  process.exit(0);
}

main().catch((err) => {
  console.error("❌ Seed failed:", err);
  process.exit(1);
});