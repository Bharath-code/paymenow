'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { getInvoices } from '../invoices/actions' // Import getInvoices from the invoices module

export async function createReminderAction(formData: FormData) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    redirect('/login')
  }

  const invoice_id = formData.get('invoice_id') as string
  const template_id = formData.get('template_id') as string
  const scheduled_at_str = formData.get('scheduled_at') as string

  // Handle scheduled_at: if it's an empty string, set it to null
  const scheduled_at = scheduled_at_str ? new Date(scheduled_at_str).toISOString() : null;

  const { error } = await supabase.from('reminders').insert({
    user_id: user.id,
    invoice_id,
    template_id,
    scheduled_at,
    status: scheduled_at ? 'scheduled' : 'pending', // 'pending' if no scheduled time, 'scheduled' otherwise
  })

  if (error) {
    console.error('Error creating reminder:', error)
    // In a real app, you'd return an error message to the client
  }

  revalidatePath('/dashboard/reminders')
  revalidatePath('/dashboard') // Also revalidate dashboard as reminders affect it
}

export async function updateReminderAction(id: string, formData: FormData) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    redirect('/login')
  }

  const invoice_id = formData.get('invoice_id') as string
  const template_id = formData.get('template_id') as string
  const scheduled_at_str = formData.get('scheduled_at') as string
  const status = formData.get('status') as string

  const scheduled_at = scheduled_at_str ? new Date(scheduled_at_str).toISOString() : null;

  const { error } = await supabase.from('reminders').update({
    invoice_id,
    template_id,
    scheduled_at,
    status,
  }).eq('id', id).eq('user_id', user.id)

  if (error) {
    console.error('Error updating reminder:', error)
  }

  revalidatePath('/dashboard/reminders')
  revalidatePath('/dashboard')
}

export async function deleteReminderAction(id: string) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    redirect('/login')
  }

  const { error } = await supabase.from('reminders').delete().eq('id', id).eq('user_id', user.id)

  if (error) {
    console.error('Error deleting reminder:', error)
  }

  revalidatePath('/dashboard/reminders')
  revalidatePath('/dashboard')
}

export async function getReminders() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    redirect('/login')
  }

  const { data: reminders, error } = await supabase.from('reminders')
    .select('*, invoices(invoice_number, amount, currency, clients(name))')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching reminders:', error)
    return []
  }

  return reminders
}

export async function sendReminderNowAction(reminderId: string) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { success: false, error: 'Unauthorized' }
  }

  // 1. Fetch reminder with invoice and client data
  const { data: reminder, error: fetchError } = await supabase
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
    .eq('id', reminderId)
    .eq('user_id', user.id)
    .single()

  if (fetchError || !reminder) {
    return { success: false, error: 'Reminder not found' }
  }

  // 2. Get user profile for sender name and branding
  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, email, brand_color')
    .eq('id', user.id)
    .single()

  // 3. Get or create payment link
  const { data: existingLinks } = await supabase
    .from('payment_links')
    .select('payment_link_url')
    .eq('invoice_id', reminder.invoices.id)
    .eq('status', 'active')
    .limit(1)

  let paymentLink = existingLinks?.[0]?.payment_link_url
  if (!paymentLink) {
    // Generate a mock payment link if no real one exists
    paymentLink = `https://pay.example.com/invoice/${reminder.invoices.id}`
  }

  // 4. Send email
  const { sendReminderEmail } = await import('@/utils/email/resend')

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
    senderName: profile?.full_name || user.email?.split('@')[0] || 'Your Freelancer',
    senderEmail: profile?.email || user.email,
    brandColor: profile?.brand_color || '#6366f1',
  })

  // 5. Update reminder status and create log
  const now = new Date().toISOString()

  if (emailResult.success) {
    await supabase
      .from('reminders')
      .update({ status: 'sent', sent_at: now })
      .eq('id', reminderId)
  }

  await supabase.from('reminder_logs').insert({
    reminder_id: reminderId,
    user_id: user.id,
    sent_at: now,
    channel: 'email',
    result: emailResult.success ? 'success' : 'failed',
    error_message: emailResult.error || null,
  })

  revalidatePath('/dashboard/reminders')
  revalidatePath(`/dashboard/reminders/${reminderId}`)
  revalidatePath('/dashboard')

  return emailResult.success
    ? { success: true, message: 'Reminder sent successfully!' }
    : { success: false, error: emailResult.error || 'Failed to send email' }
}
