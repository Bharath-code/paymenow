'use server'

import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { differenceInDays, parseISO, addDays } from 'date-fns'

interface PaymentPrediction {
  predictedDate: string | null;
  averageDaysToPay: number | null;
  confidence: 'high' | 'medium' | 'low';
  message: string;
}

export async function getPaymentPrediction(invoiceId: string): Promise<PaymentPrediction> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    redirect('/login')
  }

  // 1. Fetch the current invoice details
  const { data: currentInvoice, error: currentInvoiceError } = await supabase
    .from('invoices')
    .select('id, client_id, due_date, status')
    .eq('id', invoiceId)
    .eq('user_id', user.id)
    .single()

  if (currentInvoiceError || !currentInvoice) {
    return { predictedDate: null, averageDaysToPay: null, confidence: 'low', message: 'Could not fetch current invoice.' }
  }

  if (currentInvoice.status === 'paid') {
    return { predictedDate: null, averageDaysToPay: null, confidence: 'high', message: 'Invoice already paid.' }
  }

  // 2. Fetch all PAID invoices for this client
  const { data: paidInvoices, error: paidInvoicesError } = await supabase
    .from('invoices')
    .select('due_date, paid_at')
    .eq('client_id', currentInvoice.client_id)
    .eq('user_id', user.id)
    .eq('status', 'paid')

  if (paidInvoicesError || !paidInvoices || paidInvoices.length === 0) {
    // No historical data for this client, predict on due date + default (e.g., 7 days grace)
    if (currentInvoice.due_date) {
      const predictedDate = addDays(parseISO(currentInvoice.due_date), 7)
      return { 
        predictedDate: predictedDate.toISOString().split('T')[0], 
        averageDaysToPay: 7, 
        confidence: 'low', 
        message: 'No historical data. Predicting 7 days after due date.' 
      }
    }
    return { predictedDate: null, averageDaysToPay: null, confidence: 'low', message: 'No historical data and no due date.' }
  }

  // 3. Calculate average days to pay (from due date)
  let totalDaysToPay = 0
  let validPayments = 0

  paidInvoices.forEach(inv => {
    if (inv.due_date && inv.paid_at) {
      const days = differenceInDays(parseISO(inv.paid_at), parseISO(inv.due_date))
      totalDaysToPay += days
      validPayments++
    }
  })

  if (validPayments === 0) {
    // Should not happen if paidInvoices.length > 0 and data is good, but as fallback
    if (currentInvoice.due_date) {
      const predictedDate = addDays(parseISO(currentInvoice.due_date), 7)
      return { 
        predictedDate: predictedDate.toISOString().split('T')[0], 
        averageDaysToPay: 7, 
        confidence: 'low', 
        message: 'Insufficient historical data. Predicting 7 days after due date.' 
      }
    }
    return { predictedDate: null, averageDaysToPay: null, confidence: 'low', message: 'No valid historical payments.' }
  }

  const averageDaysToPay = Math.round(totalDaysToPay / validPayments)
  const confidence: PaymentPrediction['confidence'] = validPayments >= 3 ? 'high' : (validPayments >= 1 ? 'medium' : 'low');

  let message = `Based on ${validPayments} past payments, this client typically pays ${averageDaysToPay} days after the due date.`
  if (averageDaysToPay < 0) {
    message = `Based on ${validPayments} past payments, this client typically pays ${-averageDaysToPay} days *before* the due date.`
  }

  // 4. Project for the current invoice
  if (currentInvoice.due_date) {
    const predictedDate = addDays(parseISO(currentInvoice.due_date), averageDaysToPay)
    return { 
      predictedDate: predictedDate.toISOString().split('T')[0], 
      averageDaysToPay, 
      confidence, 
      message 
    }
  }

  return { predictedDate: null, averageDaysToPay, confidence, message: 'Due date missing for prediction.' }
}
