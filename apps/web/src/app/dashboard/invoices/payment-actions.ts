'use server'

import { createClient } from '@/utils/supabase/server'
import { createCheckoutLink } from '@/utils/lemonsqueezy/api'
import { revalidatePath } from 'next/cache'

export async function generatePaymentLinkAction(invoiceId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    throw new Error("Unauthorized");
  }

  // 1. Fetch Invoice Details
  const { data: invoice, error: invError } = await supabase
    .from('invoices')
    .select('*, clients(name, email)')
    .eq('id', invoiceId)
    .eq('user_id', user.id)
    .single();

  if (invError || !invoice) {
    throw new Error("Invoice not found");
  }

  // 2. Generate Link via LemonSqueezy
  // NOTE: In a real app, these IDs should be in ENV variables or User Settings
  const STORE_ID = process.env.LEMONSQUEEZY_STORE_ID!;
  const VARIANT_ID = process.env.LEMONSQUEEZY_VARIANT_ID!; 
  const API_KEY = process.env.LEMONSQUEEZY_API_KEY!;

  if (!STORE_ID || !VARIANT_ID || !API_KEY) {
    console.warn("LemonSqueezy env vars missing. Returning mock link.");
    // Fallback for dev/demo without keys
    const mockLink = `https://pay.example.com/checkout/${invoice.id}`;
    
    await supabase.from('payment_links').insert({
        user_id: user.id,
        invoice_id: invoiceId,
        provider: 'mock',
        payment_link_url: mockLink,
        status: 'active'
    });
    revalidatePath('/dashboard/invoices');
    return mockLink;
  }

  try {
    const checkoutUrl = await createCheckoutLink(
        STORE_ID,
        VARIANT_ID,
        {
            invoiceId: invoice.id,
            amount: invoice.amount,
            currency: invoice.currency,
            clientEmail: invoice.clients.email,
            clientName: invoice.clients.name,
            description: `Invoice #${invoice.invoice_number}`
        },
        API_KEY
    );

    // 3. Save to DB
    const { error: linkError } = await supabase.from('payment_links').insert({
        user_id: user.id,
        invoice_id: invoiceId,
        provider: 'lemonsqueezy',
        payment_link_url: checkoutUrl,
        status: 'active'
    });

    if (linkError) throw linkError;

    revalidatePath('/dashboard/invoices');
    return checkoutUrl;

  } catch (e) {
      console.error("Error creating payment link:", e);
      throw new Error("Failed to generate payment link");
  }
}
