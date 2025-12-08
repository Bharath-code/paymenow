import { createClient } from '@/utils/supabase/server'
import { NextResponse } from 'next/server'
import { sendReminderEmail } from '@/utils/email/resend'

// Vercel cron configuration - runs every 5 minutes
export const dynamic = 'force-dynamic'
export const maxDuration = 60 // 60 second timeout for processing multiple reminders

export async function GET(request: Request) {
    // Verify cron secret if configured (recommended for production)
    const authHeader = request.headers.get('authorization')
    if (process.env.CRON_SECRET && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    try {
        const supabase = await createClient()

        // Find all scheduled reminders that are due
        const now = new Date().toISOString()
        const { data: dueReminders, error: fetchError } = await supabase
            .from('reminders')
            .select(`
        *,
        invoices (
          id,
          invoice_number,
          amount,
          currency,
          due_date,
          clients (
            name,
            email
          )
        )
      `)
            .eq('status', 'scheduled')
            .lte('scheduled_at', now)
            .limit(50) // Process max 50 reminders per run to avoid timeouts

        if (fetchError) {
            console.error('Error fetching due reminders:', fetchError)
            return NextResponse.json({ error: 'Failed to fetch reminders' }, { status: 500 })
        }

        if (!dueReminders || dueReminders.length === 0) {
            return NextResponse.json({ message: 'No reminders due', processed: 0 })
        }

        const results: { id: string; success: boolean; error?: string }[] = []

        for (const reminder of dueReminders) {
            try {
                // Get user profile for sender info
                const { data: profile } = await supabase
                    .from('profiles')
                    .select('full_name, email, brand_color')
                    .eq('id', reminder.user_id)
                    .single()

                // Get existing payment link
                const { data: existingLinks } = await supabase
                    .from('payment_links')
                    .select('payment_link_url')
                    .eq('invoice_id', reminder.invoices.id)
                    .eq('status', 'active')
                    .limit(1)

                const paymentLink = existingLinks?.[0]?.payment_link_url
                    || `https://pay.example.com/invoice/${reminder.invoices.id}`

                // Send email
                const emailResult = await sendReminderEmail({
                    clientEmail: reminder.invoices.clients.email,
                    clientName: reminder.invoices.clients.name,
                    invoiceNumber: reminder.invoices.invoice_number || `INV-${reminder.invoices.id.slice(0, 8)}`,
                    amount: String(reminder.invoices.amount),
                    currency: reminder.invoices.currency || 'USD',
                    dueDate: reminder.invoices.due_date
                        ? new Date(reminder.invoices.due_date).toLocaleDateString()
                        : 'N/A',
                    paymentLink,
                    templateType: reminder.template_id as 'friendly' | 'firm' | 'final',
                    senderName: profile?.full_name || 'Your Freelancer',
                    senderEmail: profile?.email,
                    brandColor: profile?.brand_color || '#6366f1',
                })

                const sentAt = new Date().toISOString()

                // Update reminder status ONLY if email was sent successfully
                if (emailResult.success) {
                    await supabase
                        .from('reminders')
                        .update({ status: 'sent', sent_at: sentAt })
                        .eq('id', reminder.id)
                }

                // Create log entry
                await supabase.from('reminder_logs').insert({
                    reminder_id: reminder.id,
                    user_id: reminder.user_id,
                    sent_at: sentAt,
                    channel: 'email',
                    result: emailResult.success ? 'success' : 'failed',
                    error_message: emailResult.error || null,
                })

                results.push({ id: reminder.id, success: emailResult.success, error: emailResult.error })
            } catch (err) {
                console.error(`Error processing reminder ${reminder.id}:`, err)
                results.push({ id: reminder.id, success: false, error: 'Processing error' })
            }
        }

        const successCount = results.filter(r => r.success).length
        const failCount = results.filter(r => !r.success).length

        return NextResponse.json({
            message: `Processed ${dueReminders.length} reminders`,
            processed: dueReminders.length,
            succeeded: successCount,
            failed: failCount,
            results,
        })
    } catch (error) {
        console.error('Cron job error:', error)
        return NextResponse.json({ error: 'Cron job failed' }, { status: 500 })
    }
}
