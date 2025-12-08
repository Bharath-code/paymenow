'use server'

import { createOpenAI } from '@ai-sdk/openai';
import { generateText } from 'ai';

// Initialize OpenAI provider
// NOTE: In a real app, ensure OPENAI_API_KEY is set in .env.local
const openai = createOpenAI({
  apiKey: process.env.OPENAI_API_KEY || 'mock-key',
});

export async function rewriteEmailAction(
  currentBody: string, 
  tone: 'polite' | 'professional' | 'urgent' | 'short'
) {
  // If no API key is present, return a mock response to allow UI testing
  if (!process.env.OPENAI_API_KEY) {
    await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate delay
    
    const mocks: Record<string, string> = {
      polite: "Hi [Client],\n\nI hope you're having a wonderful week! I just wanted to gently bump this invoice to the top of your inbox. No rush, but would love to get this sorted when you have a moment.\n\nThanks so much!",
      professional: "Dear [Client],\n\nThis is a reminder regarding the outstanding invoice attached below. Please kindly process payment at your earliest convenience to maintain our records.\n\nRegards,",
      urgent: "ATTN: [Client],\n\nThis invoice is now significantly overdue. Immediate payment is required to avoid service interruption. Please use the link below right now.\n\nBest,",
      short: "Hi [Client], just following up on this invoice. Link is below. Thx!"
    };
    
    return { text: mocks[tone] || currentBody };
  }

  try {
    const { text } = await generateText({
      model: openai('gpt-4o'),
      prompt: `Rewrite the following email body to have a ${tone} tone. Keep placeholders like [Client Name], [Invoice Number] intact. Do not add a subject line.\n\nCurrent Body:\n"${currentBody}"`,
    });

    return { text };
  } catch (error) {
    console.error("AI Generation Error:", error);
    return { error: "Failed to generate text. Please try again." };
  }
}
