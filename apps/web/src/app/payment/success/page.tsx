import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'

export default async function SuccessPage({ searchParams }: { searchParams: Promise<{ session_id: string }> }) {
    const { session_id } = await searchParams;
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        redirect('/login')
    }

    return (
        <div className="flex min-h-screen items-center justify-center">
            <div className="text-center">
                <h1 className="text-4xl font-bold text-green-600">Payment Successful!</h1>
                <p className="mt-4 text-lg text-foreground">Thank you for your purchase.</p>
                <a href="/" className="mt-8 inline-block bg-primary text-primary-foreground px-6 py-2 rounded hover:bg-primary/90">
                    Go to Dashboard
                </a>
            </div>
        </div>
    )
}
