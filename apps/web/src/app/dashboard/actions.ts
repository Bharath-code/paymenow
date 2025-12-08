'use server'

import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { differenceInDays, parseISO, addDays, format } from 'date-fns'

export async function getRevenueData() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return []

  // Fetch all invoices
  const { data: invoices } = await supabase
    .from('invoices')
    .select('amount, status, created_at')
    .eq('user_id', user.id)

  if (!invoices) return []

  // Initialize last 6 months
  const months: { name: string; monthIndex: number; year: number; revenue: number; pending: number }[] = []
  for (let i = 5; i >= 0; i--) {
    const d = new Date()
    d.setMonth(d.getMonth() - i)
    months.push({
      name: d.toLocaleString('default', { month: 'short' }),
      monthIndex: d.getMonth(),
      year: d.getFullYear(),
      revenue: 0,
      pending: 0
    })
  }

  invoices.forEach(inv => {
    const d = new Date(inv.created_at)
    const monthIndex = d.getMonth()
    const year = d.getFullYear()

    const monthData = months.find(m => m.monthIndex === monthIndex && m.year === year)

    if (monthData) {
      if (inv.status === 'paid') {
        monthData.revenue += Number(inv.amount)
      } else if (inv.status === 'pending' || inv.status === 'overdue') {
        monthData.pending += Number(inv.amount)
      }
    }
  })

  return months.map(({ name, revenue, pending }) => ({ name, revenue, pending }))
}

export async function getDashboardStats() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Fetch all invoices
  const { data: invoices, error } = await supabase
    .from('invoices')
    .select('amount, status, created_at, currency')
    .eq('user_id', user.id)

  if (error) {
    console.error('Error fetching dashboard stats:', error)
    return {
      outstanding: 0,
      overdueCount: 0,
      paidThisMonth: 0,
      currency: 'USD' // Default
    }
  }

  const now = new Date()
  const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)

  let outstanding = 0
  let overdueCount = 0
  let paidThisMonth = 0
  // Assumes single currency for MVP simplicity, or takes the first one found
  let currency = 'USD'

  invoices.forEach(inv => {
    if (inv.currency) currency = inv.currency

    if (inv.status === 'pending' || inv.status === 'overdue') {
      outstanding += Number(inv.amount)
    }

    if (inv.status === 'overdue') {
      overdueCount++
    }

    if (inv.status === 'paid') {
      const paidDate = new Date(inv.created_at) // Using created_at as proxy for paid_at for MVP if paid_at missing
      if (paidDate >= firstDayOfMonth) {
        paidThisMonth += Number(inv.amount)
      }
    }
  })

  return {
    outstanding: outstanding.toFixed(2),
    overdueCount,
    paidThisMonth: paidThisMonth.toFixed(2),
    currency
  }
}

export interface PaymentPrediction {
  invoiceId: string;
  invoiceNumber: string;
  clientName: string;
  amount: number;
  currency: string;
  predictedDate: string;
  daysUntilPayment: number;
  confidence: 'high' | 'medium' | 'low';
}

export async function getUpcomingPaymentPredictions(): Promise<PaymentPrediction[]> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return []

  // Fetch pending/overdue invoices with client info
  const { data: pendingInvoices, error } = await supabase
    .from('invoices')
    .select('id, invoice_number, amount, currency, due_date, client_id, clients(name)')
    .eq('user_id', user.id)
    .in('status', ['pending', 'overdue'])
    .order('due_date', { ascending: true })
    .limit(5)

  if (error || !pendingInvoices) return []

  const predictions: PaymentPrediction[] = []

  for (const invoice of pendingInvoices) {
    // Get payment history for this client
    const { data: paidInvoices } = await supabase
      .from('invoices')
      .select('due_date, paid_at')
      .eq('client_id', invoice.client_id)
      .eq('user_id', user.id)
      .eq('status', 'paid')

    let averageDaysToPay = 7 // Default
    let confidence: 'high' | 'medium' | 'low' = 'low'

    if (paidInvoices && paidInvoices.length > 0) {
      let totalDays = 0
      let validCount = 0

      paidInvoices.forEach(inv => {
        if (inv.due_date && inv.paid_at) {
          totalDays += differenceInDays(parseISO(inv.paid_at), parseISO(inv.due_date))
          validCount++
        }
      })

      if (validCount > 0) {
        averageDaysToPay = Math.round(totalDays / validCount)
        confidence = validCount >= 3 ? 'high' : validCount >= 1 ? 'medium' : 'low'
      }
    }

    const dueDate = invoice.due_date ? parseISO(invoice.due_date) : new Date()
    const predictedDate = addDays(dueDate, averageDaysToPay)
    const daysUntilPayment = differenceInDays(predictedDate, new Date())

    predictions.push({
      invoiceId: invoice.id,
      invoiceNumber: invoice.invoice_number || `INV-${invoice.id.slice(0, 8)}`,
      clientName: (invoice.clients as any)?.name || 'Unknown',
      amount: Number(invoice.amount),
      currency: invoice.currency || 'USD',
      predictedDate: format(predictedDate, 'MMM d'),
      daysUntilPayment,
      confidence
    })
  }

  return predictions
}
