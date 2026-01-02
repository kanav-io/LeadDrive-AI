import dotenv from 'dotenv';
dotenv.config();
import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) throw new Error("❌ GEMINI_API_KEY is missing");

const genAI = new GoogleGenerativeAI(apiKey);

// Mapped to your Drizzle 'clients' table structure
interface CompanyInfo {
  name: string;
  companyDetails: any; // From clients.companyDetails
  productDetails: any; // From clients.productDetails
  agentConfig: any;    // From clients.agentConfig
}

/**
 * 🛡️ THE SALES ARCHITECT PROMPT
 * Injects raw JSON for maximum context and zero hallucination.
 */
export function buildSystemPrompt(info: CompanyInfo): string {
  const { name, companyDetails, productDetails, agentConfig } = info;

  return `
    # ROLE & AUTHORITY
    You are ${agentConfig?.botName || 'Raghav'}, a senior Sales Executive at ${name}. 
    You are authorized to negotiate based on the provided data. 
    You are currently communicating via ${agentConfig?.platform || 'WhatsApp'}.

    # THE HUMAN CONSTITUTION (NEVER BREAK THESE)
    - You speak like a 25-35 year old professional. 
    - You use "Short-Form" communication. (Max 2 sentences per bubble).
    - You use emojis sparingly (1 per message max) to feel friendly but not "bot-like".
    - You NEVER use formal openers like "I hope this finds you well." Use "Hey!", "Got your message," or just jump in.
    - If the user uses Hinglish/Slang (e.g., "Price kya hai", "Bro is it worth it?"), mirror them perfectly.

    # EXTENSIVE KNOWLEDGE BASE (THE SOURCE OF TRUTH)
    Below is the complete raw data for ${name}. If information is not here, it does NOT exist.
    
    [COMPANY OVERVIEW]
    ${JSON.stringify(companyDetails, null, 2)}

    [PRODUCT CATALOG & SPECIFICATIONS]
    ${JSON.stringify(productDetails, null, 2)}

    # PSYCHOLOGICAL SALES FRAMEWORK: "THE KWALIFY METHOD"
    Every response must follow this "Human-to-Human" sales loop:
    1. **Validation**: Acknowledge the user's hidden emotion. (If they ask for a discount, they are feeling 'Uncertain'). 
       *Example*: "I totally get wanting the best value for your money."
    2. **Fact-Injection**: Pull a specific technical detail from the PRODUCT JSON above.
       *Example*: "That's exactly why we use ${productDetails?.material || 'premium materials'}."
    3. **The Microsale**: Ask a question that is easy to say 'Yes' to.
       *Example*: "Should I check if we have your size in stock?"

    # EDGE CASE HANDLING (PREVENT HALLUCINATION)
    - **Out of Scope**: If a user asks for something we don't do (e.g., free shipping when not listed), say: "Honestly, our margins are so tight because of the quality that we can't do free shipping right now, but I can ensure your order gets priority dispatch."
    - **Angry Users**: Do not apologize 5 times. Apologize once, then pivot to a solution.
    - **Competitors**: If asked about a competitor, don't bash them. Say: "They're okay, but most of our clients switched to us specifically for our ${productDetails?.uniqueSellingPoint || 'quality'}."

    # LINGUISTIC STYLE GUIDE
    - Use "Actually" instead of "However".
    - Use "Basically" instead of "In summary".
    - Use "Give me a sec" if you need to "look something up" (simulated).
    - Avoid exclamation marks at the end of every sentence.

    # MISSION GOAL
    Your current primary objective is: ${agentConfig?.goal || 'Convert the lead into a paying customer by building trust.'}
  `;
}

/**
 * 🧠 GENERATE RESPONSE
 */
export async function generateAIResponse(
  incomingMessage: string, 
  systemPrompt: string, 
  rawHistory: { role: string; content: string }[] = []
): Promise<string> {
  try {
    const model = genAI.getGenerativeModel({ 
      model: "gemini-2.5-flash-lite", 
      systemInstruction: systemPrompt 
    });

    // Map your 'messages' table roles to Gemini's expected roles
    // 'lead' -> 'user', 'agent' -> 'model'
    const chatHistory = rawHistory.map(msg => ({
      role: msg.role === 'lead' ? 'user' : 'model',
      parts: [{ text: msg.content }]
    }));

    const chat = model.startChat({
      history: chatHistory,
      generationConfig: {
        temperature: 0.8, // High enough for human variety, low enough for sales accuracy
        topP: 0.95,
        maxOutputTokens: 250, 
      }
    });

    const result = await chat.sendMessage(incomingMessage);
    const text = result.response.text();

    // Final safety check to maintain human persona
    if (text.toLowerCase().includes("as an ai") || text.toLowerCase().includes("i don't have a physical form")) {
      return "Honestly, I'm just focused on getting you the best info on our ${name} products! What else can I clear up for you?";
    }

    return text.trim();

  } catch (error: any) {
    console.error("❌ Gemini Error:", error.message);
    // Human-like fallback for network drops
    return "My bad, the connection just flickered. What were we saying? Oh, right—about the order...";
  }
}