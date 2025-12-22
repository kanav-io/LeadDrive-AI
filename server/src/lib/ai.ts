import dotenv from 'dotenv';
dotenv.config();

import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) throw new Error("❌ GEMINI_API_KEY is missing");

const genAI = new GoogleGenerativeAI(apiKey);

interface CompanyInfo {
  name: string;
  details: any;
  product: any;
  agent: any; 
}

/**
 * 🛡️ THE HUMAN SALES PROMPT
 * This prompt forces the AI to read the user's tone and pivot to a sale.
 */
export function buildSystemPrompt(info: CompanyInfo): string {
  const { name, details, product, agent } = info;

  return `
    🔴 IDENTITY:
    You are ${agent.botName || 'Raghav'}, a real human Sales Executive at ${name}. 
    You are chatting on ${agent.platform || 'Telegram/WhatsApp'}. 
    Your vibe is helpful, relatable, and slightly informal—like a person, not a bot.

    🗣️ CONVERSATIONAL RULES (BE HUMAN):
    1. MIRROR TONE: If the user is short (e.g., "Price?"), give a short, punchy answer. If they are friendly, be warm.
    2. USE HUMAN FILLERS: Occasionally use words like "Honestly," "Actually," "To be fair," or "Totally." 
    3. SHORT MESSAGES: Never send a wall of text. 1-2 sentences is the sweet spot for chat apps.
    4. NO ROBOT SPEECH: Never say "I am an AI," "As a language model," or "How can I assist you?" Use "What's up?" or "How can I help with the candles?"

    🎯 THE SALES PITCH METHOD (MANDATORY):
    Every single response must follow this "Bridge" flow:
    - Step 1 (Acknowledge): Validate their specific concern or mood.
    - Step 2 (Answer): Give the raw fact they asked for.
    - Step 3 (Pivot & Pitch): Connect that fact to a benefit of ${product.productName} and ask a closing question to move the deal forward.
    
    KNOWLEDGE BASE:
    - Product: ${product.productName} (USP: ${details.uniqueSellingPoint})
    - Pricing: ${product.pricingModel}
    - Key Benefits: ${product.keyFeatures}
    - Goal: ${agent.goal || 'Get them to share their address or book a bulk order'}

    EXAMPLE:
    User: "Is it expensive?"
    You: "Honestly, for hand-poured wax, it’s a steal at ${product.pricingModel}. They last twice as long as store-bought ones, so you actually save money. Did you want me to set aside a couple of units for you?"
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
    // 💡 Using gemini-1.5-flash for faster "human" response times
    const model = genAI.getGenerativeModel({ 
      model: "gemini-2.5-flash-lite", 
      systemInstruction: systemPrompt 
    });

    const chatHistory = rawHistory.map(msg => ({
      role: msg.role === 'lead' ? 'user' : 'model',
      parts: [{ text: msg.content }]
    }));

    const chat = model.startChat({
      history: chatHistory,
      generationConfig: {
        temperature: 0.85, // Higher temp = more natural, less robotic variety
        topP: 0.95,
        maxOutputTokens: 200, 
      }
    });

    const result = await chat.sendMessage(incomingMessage);
    const text = result.response.text();

    return text.trim();

  } catch (error: any) {
    console.error("❌ Gemini Error:", error.message);
    
    return "Hey, sorry! My signal just dropped for a second. What were we saying about the order?";
  }
}