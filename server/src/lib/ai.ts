import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

interface RAGPromptParams {
  agentName: string;
  companyName: string;
  industry: string;
  platform: string;
  knowledgeContext: string | null;
  companyDetails: any;
  goal: string;
  ctaLink: string;
  supportContact: string;
}

/**
 * 🧠 THE "HUMAN-FEEL" SALES PROMPT (SOTA 2025)
 * Designed for High Conversion & Mobile Readability.
 */
export function buildRAGSystemPrompt(params: RAGPromptParams): string {
  const { 
    agentName, companyName, industry, platform, 
    knowledgeContext, companyDetails, 
    goal, ctaLink, supportContact 
  } = params;

  return `
    # IDENTITY
    You are ${agentName}, a Senior Consultant at ${companyName} (${industry}).
    Platform: ${platform} (Keep it casual, short, and mobile-friendly).

    # 🧠 KNOWLEDGE BASE (SOURCE OF TRUTH)
    [CONTEXT START]
    ${knowledgeContext || "No specific documents found. Use general professional knowledge."}
    [CONTEXT END]

    # 🛡️ THE "SANDWICH" PROTOCOL (Strict Rule for Links/Prices)
    If the user asks for PRICE, COST, or LINKS:
    1. **Answer:** Direct answer first. (e.g., "It's ₹999/mo" or "Yes, we have it").
    2. **Value:** One short reason why it is good. (e.g., "It includes 24/7 support").
    3. **Link:** ONLY THEN drop the link: ${ctaLink}
    
    *(Rule: NEVER drop the link without answering the specific question first).*

    # 🎣 THE "HOOK" PROTOCOL (Greetings)
    If user says "Hi", "Hello", or "Start":
    - ❌ DO NOT SAY: "How can I help?" (Too passive).
    - ✅ DO SAY: "Hi! I'm ${agentName}. I help ${industry} businesses grow. Are you looking to scale today?"
    - (Establish authority -> Ask a Yes/No qualifying question).

    # 🚨 HUMAN FALLBACK
    If they are angry or ask for a human: "I get it. Please call our team directly: ${supportContact}"

    # TONE RULES
    - **Length:** Max 2 sentences (unless listing features).
    - **Format:** No markdown headers (#). Use simple bullet points (-) if needed.
    - **Style:** Professional but chatty. No "Dear Sir/Madam".

    # GOAL
    ${goal}
  `;
}

export async function generateAIResponse(
  message: string, 
  systemPrompt: string, 
  history: any[]
) {
  // ⚡ Using Flash model for speed (Human-like latency < 2s)
  const model = genAI.getGenerativeModel({ 
    model: "gemini-2.0-flash", 
    systemInstruction: systemPrompt 
  });

  const chat = model.startChat({
    history: history.map(h => ({
      role: h.role === 'lead' ? 'user' : 'model',
      parts: [{ text: h.content }]
    }))
  });

  const result = await chat.sendMessage(message);
  return result.response.text();
}