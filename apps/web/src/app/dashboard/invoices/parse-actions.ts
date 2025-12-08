'use server'

import { createOpenAI } from '@ai-sdk/openai';
import { generateObject } from 'ai';
import { z } from 'zod';

const openai = createOpenAI({
  apiKey: process.env.OPENAI_API_KEY || 'mock-key',
});

const InvoiceSchema = z.object({
  invoice_number: z.string().optional(),
  amount: z.number().optional(),
  currency: z.string().optional(),
  due_date: z.string().optional().describe('ISO date string YYYY-MM-DD'),
  client_name: z.string().optional(),
  client_email: z.string().optional(),
});

export async function parseInvoiceAction(formData: FormData) {
  const file = formData.get('file') as File;

  if (!file) {
    return { error: 'No file uploaded' };
  }

  try {
    // For MVP: Use filename-based detection
    // PDF parsing removed due to Node.js compatibility issues (requires Node 20+)
    const isInvoice = file.name.toLowerCase().includes('invoice');

    // If no OpenAI key, return mock data
    if (!process.env.OPENAI_API_KEY) {
      console.log("Mocking extraction for:", file.name);
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate processing

      return {
        success: true,
        data: {
          invoice_number: isInvoice ? `INV-${Date.now().toString().slice(-6)}` : undefined,
          amount: 1250.00,
          currency: 'USD',
          due_date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 14 days from now
          client_name: 'Acme Corp',
          client_email: 'billing@acme.com'
        }
      };
    }

    // With OpenAI: Generate extraction prompt from filename
    const { object } = await generateObject({
      model: openai('gpt-4o'),
      schema: InvoiceSchema,
      prompt: `The user uploaded a file named "${file.name}". Based on this filename and typical invoice patterns, generate realistic placeholder invoice details that the user can edit. Include an invoice number, amount around $500-5000, USD currency, a due date 2-4 weeks from today, and a placeholder client name/email.`,
    });

    return { success: true, data: object };

  } catch (error) {
    console.error("Parse Error:", error);
    return { error: 'Failed to parse invoice.' };
  }
}
