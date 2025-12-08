'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { getClients } from '../clients/actions' // Import getClients from the clients module
import { inngest } from '@/lib/inngest/client'

export async function createInvoiceAction(formData: FormData) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    redirect('/login')
  }

  const client_id = formData.get('client_id') as string
  const amount = parseFloat(formData.get('amount') as string)
  const currency = formData.get('currency') as string
  const due_date = formData.get('due_date') as string
  const invoice_url = formData.get('invoice_url') as string
  const invoice_number = formData.get('invoice_number') as string

  const { data: invoice, error } = await supabase.from('invoices').insert({
    user_id: user.id,
    client_id,
    amount,
    currency,
    due_date,
    invoice_url,
    invoice_number,
    status: 'pending', // Default status
  }).select().single()

  if (error) {
    console.error('Error creating invoice:', error)
    return { error: 'Failed to create invoice' }
  }

  // Trigger Inngest to schedule automated reminders if due date is provided
  if (invoice && due_date) {
    try {
      await inngest.send({
        name: "invoice/created",
        data: {
          invoiceId: invoice.id,
          dueDate: due_date,
          userId: user.id
        }
      });
    } catch (inngestError) {
      // Log but don't fail - reminders are optional
      console.error('Failed to schedule reminders:', inngestError)
    }
  }

  revalidatePath('/dashboard/invoices')
  return { success: true, invoiceId: invoice?.id }
}


export async function updateInvoiceAction(id: string, formData: FormData) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    redirect('/login')
  }

  const client_id = formData.get('client_id') as string
  const amount = parseFloat(formData.get('amount') as string)
  const currency = formData.get('currency') as string
  const due_date = formData.get('due_date') as string
  const invoice_url = formData.get('invoice_url') as string
  const invoice_number = formData.get('invoice_number') as string
  const status = formData.get('status') as string

  const updateData: any = {
    client_id,
    amount,
    currency,
    due_date,
    invoice_url,
    invoice_number,
    status,
  };

  // If status is being set to 'paid', record the paid_at timestamp
  if (status === 'paid') {
    updateData.paid_at = new Date().toISOString();
  }

  const { error } = await supabase.from('invoices').update(updateData).eq('id', id).eq('user_id', user.id)

  if (error) {
    console.error('Error updating invoice:', error)
  }

  revalidatePath('/dashboard/invoices')
}

export async function deleteInvoiceAction(id: string) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    redirect('/login')
  }

  const { error } = await supabase.from('invoices').delete().eq('id', id).eq('user_id', user.id)

  if (error) {
    console.error('Error deleting invoice:', error)
  }

  revalidatePath('/dashboard/invoices')
}

export async function getInvoices() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    redirect('/login')
  }

  const { data: invoices, error } = await supabase.from('invoices')
    .select('*, clients(name, email), payment_links(payment_link_url)')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching invoices:', error)
    return []
  }

  return invoices
}

export async function getUnpaidInvoices() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    redirect('/login')
  }

  // Get all invoices (removed status filter - will show all invoices that need reminders)
  const { data: invoices, error } = await supabase.from('invoices')
    .select('id, client_id, invoice_number, amount, currency, due_date, status, clients(name, email)')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching invoices for reminders:', error)
    return []
  }

  // Filter out paid invoices in JavaScript (handles null/undefined status)
  const unpaidInvoices = invoices?.filter(inv => inv.status !== 'paid') || []

  return unpaidInvoices
}
