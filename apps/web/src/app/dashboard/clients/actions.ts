'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'

export async function createClientAction(formData: FormData) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    redirect('/login')
  }

  const name = formData.get('name') as string
  const email = formData.get('email') as string
  const currency = formData.get('currency') as string

  const { error } = await supabase.from('clients').insert({
    user_id: user.id,
    name,
    email,
    currency,
  })

  if (error) {
    console.error('Error creating client:', error)
    // In a real app, you'd likely return an error message to the client
  }

  revalidatePath('/dashboard/clients')
}

export async function updateClientAction(id: string, formData: FormData) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    redirect('/login')
  }

  const name = formData.get('name') as string
  const email = formData.get('email') as string
  const currency = formData.get('currency') as string

  const { error } = await supabase.from('clients').update({
    name,
    email,
    currency,
  }).eq('id', id).eq('user_id', user.id) // Ensure user can only update their own clients

  if (error) {
    console.error('Error updating client:', error)
  }

  revalidatePath('/dashboard/clients')
}

export async function deleteClientAction(id: string) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    redirect('/login')
  }

  const { error } = await supabase.from('clients').delete().eq('id', id).eq('user_id', user.id)

  if (error) {
    console.error('Error deleting client:', error)
  }

  revalidatePath('/dashboard/clients')
}

export async function getClients() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    redirect('/login')
  }

  const { data: clients, error } = await supabase.from('clients').select('*').eq('user_id', user.id)

  if (error) {
    console.error('Error fetching clients:', error)
    return []
  }

  return clients
}
