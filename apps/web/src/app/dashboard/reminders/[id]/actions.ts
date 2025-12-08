'use server'

import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'

export async function getReminderDetails(id: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    redirect('/login')
  }

  // Fetch reminder with nested invoice and client data
  const { data: reminder, error } = await supabase
    .from('reminders')
    .select(`
      *,
      invoices (
        invoice_number,
        amount,
        currency,
        clients (
          name,
          email
        )
      )
    `)
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  if (error || !reminder) {
    return null
  }

  // Fetch logs separately (or could use nested select if relationship set up, but this is cleaner for now)
  const { data: logs } = await supabase
    .from('reminder_logs')
    .select('*')
    .eq('reminder_id', id)
    .order('sent_at', { ascending: false })

  return {
    ...reminder,
    logs: logs || []
  }
}
