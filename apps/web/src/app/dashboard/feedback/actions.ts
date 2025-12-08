'use server'

import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'

export async function submitFeedbackAction(formData: FormData) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    redirect('/login')
  }

  const message = formData.get('message') as string
  const category = formData.get('category') as string || 'feedback'

  if (!message || message.trim().length === 0) {
    return { error: 'Feedback message cannot be empty.' };
  }

  const { error } = await supabase.from('feedback').insert({
    user_id: user.id,
    message,
    category,
  })

  if (error) {
    console.error('Error submitting feedback:', error)
    return { error: 'Failed to submit feedback. Please try again.' };
  }

  revalidatePath('/dashboard'); // Optionally revalidate relevant paths
  return { success: 'Thank you for your feedback!' };
}
