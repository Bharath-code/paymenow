'use server'

import { createClient } from '@/utils/supabase/server'

export async function getOnboardingStatus() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) return null

  const [
    { count: clientCount },
    { count: invoiceCount },
    { count: reminderCount },
    { data: profile } 
  ] = await Promise.all([
    supabase.from('clients').select('*', { count: 'exact', head: true }).eq('user_id', user.id),
    supabase.from('invoices').select('*', { count: 'exact', head: true }).eq('user_id', user.id),
    supabase.from('reminders').select('*', { count: 'exact', head: true }).eq('user_id', user.id),
    supabase.from('profiles').select('full_name').eq('id', user.id).single()
  ])

  return {
    hasClient: (clientCount || 0) > 0,
    hasInvoice: (invoiceCount || 0) > 0,
    hasReminder: (reminderCount || 0) > 0,
    hasProfile: !!profile?.full_name, 
  }
}
