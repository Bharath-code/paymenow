import { inngest } from "./client";
import { createClient } from "@supabase/supabase-js";
import { Resend } from "resend";

// Initialize Supabase client for server-side use in Inngest functions
const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY! // Need service role for background jobs
);

const resend = new Resend(process.env.RESEND_API_KEY);

// Types
interface InvoiceWithClient {
    id: string;
    invoice_number: string;
    amount: number;
    currency: string;
    due_date: string;
    status: string;
    user_id: string;
    clients: {
        name: string;
        email: string;
    };
}

// ==========================================
// EVENT: When a new invoice is created
// ==========================================
export const scheduleInvoiceReminders = inngest.createFunction(
    { id: "schedule-invoice-reminders", name: "Schedule Invoice Reminders" },
    { event: "invoice/created" },
    async ({ event, step }) => {
        const { invoiceId, dueDate } = event.data;

        // Parse due date
        const dueDateObj = new Date(dueDate);
        const now = new Date();

        // Calculate reminder dates
        const threeDaysBefore = new Date(dueDateObj);
        threeDaysBefore.setDate(threeDaysBefore.getDate() - 3);

        const onDueDate = dueDateObj;

        const sevenDaysAfter = new Date(dueDateObj);
        sevenDaysAfter.setDate(sevenDaysAfter.getDate() + 7);

        // Schedule: 3 days before due date (if still in future)
        if (threeDaysBefore > now) {
            await step.sendEvent("schedule-3-days-before", {
                name: "reminder/send",
                data: { invoiceId, reminderType: "3_days_before" },
                ts: threeDaysBefore.getTime()
            });
        }

        // Schedule: On due date (if still in future)
        if (onDueDate > now) {
            await step.sendEvent("schedule-on-due-date", {
                name: "reminder/send",
                data: { invoiceId, reminderType: "on_due_date" },
                ts: onDueDate.getTime()
            });
        }

        // Schedule: 7 days after due date (always schedule for overdue follow-up)
        await step.sendEvent("schedule-7-days-after", {
            name: "reminder/send",
            data: { invoiceId, reminderType: "7_days_after" },
            ts: sevenDaysAfter.getTime()
        });

        return { scheduled: true, invoiceId };
    }
);

// ==========================================
// EVENT: Send a scheduled reminder
// ==========================================
export const sendScheduledReminder = inngest.createFunction(
    { id: "send-scheduled-reminder", name: "Send Scheduled Reminder" },
    { event: "reminder/send" },
    async ({ event, step }) => {
        const { invoiceId, reminderType } = event.data;

        // Step 1: Fetch invoice details
        const invoice = await step.run("fetch-invoice", async () => {
            const { data, error } = await supabase
                .from("invoices")
                .select("*, clients(name, email)")
                .eq("id", invoiceId)
                .single();

            if (error) throw new Error(`Failed to fetch invoice: ${error.message}`);
            return data as InvoiceWithClient;
        });

        // Step 2: Check if invoice is still unpaid
        if (invoice.status === "paid") {
            return { skipped: true, reason: "Invoice already paid" };
        }

        // Step 3: Get user profile for branding
        const profile = await step.run("fetch-profile", async () => {
            const { data } = await supabase
                .from("profiles")
                .select("full_name, email, brand_color, avatar_url")
                .eq("id", invoice.user_id)
                .single();
            return data;
        });

        // Step 4: Determine email template based on reminder type
        const templateMap: Record<string, { subject: string; tone: "friendly" | "firm" | "final" }> = {
            "3_days_before": {
                subject: `Friendly Reminder: Invoice ${invoice.invoice_number} due soon`,
                tone: "friendly"
            },
            "on_due_date": {
                subject: `Payment Due Today: Invoice ${invoice.invoice_number}`,
                tone: "firm"
            },
            "7_days_after": {
                subject: `Overdue Notice: Invoice ${invoice.invoice_number}`,
                tone: "final"
            }
        };

        const template = templateMap[reminderType] || templateMap["friendly"];

        // Step 5: Send the email
        const emailResult = await step.run("send-email", async () => {
            const clientInfo = Array.isArray(invoice.clients) ? invoice.clients[0] : invoice.clients;

            const result = await resend.emails.send({
                from: `${profile?.full_name || 'PayMeNow'} <reminders@${process.env.RESEND_DOMAIN || 'resend.dev'}>`,
                to: clientInfo.email,
                subject: template.subject,
                html: generateReminderEmail({
                    clientName: clientInfo.name,
                    invoiceNumber: invoice.invoice_number,
                    amount: invoice.amount,
                    currency: invoice.currency,
                    dueDate: invoice.due_date,
                    senderName: profile?.full_name || "Your Freelancer",
                    brandColor: profile?.brand_color || "#6366f1",
                    tone: template.tone
                })
            });

            return result;
        });

        // Step 6: Log the reminder
        await step.run("log-reminder", async () => {
            // Create a reminder record
            const { data: reminder } = await supabase
                .from("reminders")
                .insert({
                    user_id: invoice.user_id,
                    invoice_id: invoiceId,
                    template_id: template.tone,
                    status: "sent",
                    sent_at: new Date().toISOString()
                })
                .select()
                .single();

            // Log the send event
            if (reminder) {
                await supabase.from("reminder_logs").insert({
                    reminder_id: reminder.id,
                    user_id: invoice.user_id,
                    sent_at: new Date().toISOString(),
                    channel: "email",
                    result: emailResult.error ? "failed" : "success",
                    error_message: emailResult.error?.message || null
                });
            }
        });

        // Step 7: Schedule weekly follow-ups if overdue and not paid
        if (reminderType === "7_days_after") {
            // Schedule another reminder in 7 days (will check if still unpaid)
            const nextReminder = new Date();
            nextReminder.setDate(nextReminder.getDate() + 7);

            await step.sendEvent("schedule-weekly-followup", {
                name: "reminder/send",
                data: { invoiceId, reminderType: "7_days_after" },
                ts: nextReminder.getTime()
            });
        }

        return {
            sent: true,
            invoiceId,
            reminderType,
            emailId: emailResult.data?.id
        };
    }
);

// ==========================================
// Helper: Generate reminder email HTML
// ==========================================
function generateReminderEmail(params: {
    clientName: string;
    invoiceNumber: string;
    amount: number;
    currency: string;
    dueDate: string;
    senderName: string;
    brandColor: string;
    tone: "friendly" | "firm" | "final";
}): string {
    const { clientName, invoiceNumber, amount, currency, dueDate, senderName, brandColor, tone } = params;

    const dueDateFormatted = new Date(dueDate).toLocaleDateString('en-US', {
        month: 'long', day: 'numeric', year: 'numeric'
    });

    const messages = {
        friendly: {
            greeting: `Hi ${clientName},`,
            body: `Just a friendly reminder that invoice <strong>#${invoiceNumber}</strong> for <strong>${currency} ${amount.toLocaleString()}</strong> is due on ${dueDateFormatted}. I wanted to give you a heads up so you have time to process the payment.`,
            closing: "Thanks so much for your business!"
        },
        firm: {
            greeting: `Hi ${clientName},`,
            body: `This is a reminder that invoice <strong>#${invoiceNumber}</strong> for <strong>${currency} ${amount.toLocaleString()}</strong> is due today (${dueDateFormatted}). Please process the payment at your earliest convenience.`,
            closing: "Thank you for your prompt attention to this matter."
        },
        final: {
            greeting: `Dear ${clientName},`,
            body: `Invoice <strong>#${invoiceNumber}</strong> for <strong>${currency} ${amount.toLocaleString()}</strong> was due on ${dueDateFormatted} and is now overdue. Please arrange payment as soon as possible to avoid any further action.`,
            closing: "If you have already sent payment, please disregard this notice."
        }
    };

    const msg = messages[tone];

    return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1f2937; }
        .container { max-width: 600px; margin: 0 auto; padding: 40px 20px; }
        .header { border-bottom: 3px solid ${brandColor}; padding-bottom: 20px; margin-bottom: 30px; }
        .content { margin-bottom: 30px; }
        .footer { border-top: 1px solid #e5e7eb; padding-top: 20px; color: #6b7280; font-size: 14px; }
        .amount { font-size: 24px; font-weight: bold; color: ${brandColor}; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h2 style="margin: 0; color: ${brandColor};">Payment Reminder</h2>
        </div>
        <div class="content">
          <p>${msg.greeting}</p>
          <p>${msg.body}</p>
          <p>${msg.closing}</p>
        </div>
        <div class="footer">
          <p>Best regards,<br><strong>${senderName}</strong></p>
          <p style="font-size: 12px; color: #9ca3af;">Sent via PayMeNow</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

// Export all functions for the Inngest serve handler
export const functions = [
    scheduleInvoiceReminders,
    sendScheduledReminder
];
