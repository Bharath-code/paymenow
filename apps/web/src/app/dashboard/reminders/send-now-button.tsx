'use client'

import { Button } from '@/components/ui/button'
import { sendReminderNowAction } from './actions'
import { useState } from 'react'
import { Send, Loader2 } from 'lucide-react'
import { toast } from 'sonner'

interface SendNowButtonProps {
    reminderId: string
    status: string
}

export function SendNowButton({ reminderId, status }: SendNowButtonProps) {
    const [loading, setLoading] = useState(false)

    // Only show for pending or scheduled reminders
    if (status === 'sent' || status === 'failed') {
        return null
    }

    const handleSend = async () => {
        setLoading(true)

        try {
            const result = await sendReminderNowAction(reminderId)

            if (result.success) {
                toast.success(result.message || 'Reminder sent successfully!')
            } else {
                toast.error(result.error || 'Failed to send reminder')
            }
        } catch (error) {
            toast.error('Something went wrong. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <Button
            onClick={handleSend}
            disabled={loading}
            size="sm"
            className="bg-primary hover:bg-primary/90"
        >
            {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
                <>
                    <Send className="h-4 w-4 mr-1" />
                    Send Now
                </>
            )}
        </Button>
    )
}
