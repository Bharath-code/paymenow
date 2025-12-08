'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'

export async function updateProfileAction(formData: FormData) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    redirect('/login')
  }

  const full_name = formData.get('full_name') as string
  const brand_color = formData.get('brand_color') as string
  const avatar_url = formData.get('avatar_url') as string

  // Use upsert to create profile if it doesn't exist
  const { error } = await supabase
    .from('profiles')
    .update({
      full_name,
      brand_color,
      avatar_url,
      updated_at: new Date().toISOString()
    })
    .eq('id', user.id)

  if (error) {
    console.error('Error updating profile:', error.message, error.details, error.hint)
    return { error: `Failed to update profile: ${error.message}` }
  }

  revalidatePath('/dashboard/settings')
  return { success: 'Profile updated successfully' }
}


export async function getProfile() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    redirect('/login')
  }

  const { data: profile, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (error) {
    console.error('Error fetching profile:', error)
    return null
  }

  return profile
}
