import { createClient } from '@/utils/supabase/client';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
    // TODO: Verify Dodo Payments signature
    // const signature = request.headers.get('x-dodo-signature');
    // const secret = process.env.DODO_PAYMENTS_WEBHOOK_SECRET;

    try {
        const payload = await request.json();
        // console.log('Webhook received', payload);

        const { type, data } = payload;
        const supabase = createClient();

        // Handle subscription/plan upgrades
        if (type === 'payment.succeeded' || type === 'subscription.created') {
            const metadata = data.metadata || {};
            const { user_id, plan } = metadata;

            if (user_id && plan) {
                const { error } = await supabase.rpc('update_user_plan', {
                    target_user_id: user_id,
                    new_plan: plan,
                    secret_key: process.env.DODO_PAYMENTS_WEBHOOK_SECRET
                });

                if (error) {
                    console.error('Failed to update plan', error);
                    return NextResponse.json({ error: 'Failed to update plan' }, { status: 500 });
                }
            }
        }

        // Handle invoice payment completion
        if (type === 'checkout.completed' || type === 'payment.completed') {
            const metadata = data.metadata || {};
            const { invoice_id } = metadata;

            if (invoice_id) {
                // 1. Update invoice status to 'paid'
                const { error: invoiceError } = await supabase
                    .from('invoices')
                    .update({
                        status: 'paid',
                        paid_at: new Date().toISOString()
                    })
                    .eq('id', invoice_id);

                if (invoiceError) {
                    console.error('Failed to update invoice status', invoiceError);
                }

                // 2. Cancel any pending reminders for this invoice
                const { error: reminderError } = await supabase
                    .from('reminders')
                    .update({ status: 'cancelled' })
                    .eq('invoice_id', invoice_id)
                    .in('status', ['pending', 'scheduled']);

                if (reminderError) {
                    console.error('Failed to cancel reminders', reminderError);
                }

                // 3. Update payment link status
                await supabase
                    .from('payment_links')
                    .update({ status: 'completed' })
                    .eq('invoice_id', invoice_id);
            }
        }

        return NextResponse.json({ received: true });
    } catch (error) {
        console.error('Webhook error', error);
        return NextResponse.json({ error: 'Webhook handler failed' }, { status: 400 });
    }
}
