'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { submitFeedbackAction } from '@/app/dashboard/feedback/actions' // Corrected path
import { Loader2 } from 'lucide-react'

export function FeedbackDialog() {
  const [isOpen, setIsOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [feedbackMessage, setFeedbackMessage] = useState('')
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setStatusMessage(null);

    if (feedbackMessage.trim() === '') {
      setStatusMessage({ type: 'error', text: 'Feedback cannot be empty.' });
      setIsLoading(false);
      return;
    }

    const formData = new FormData();
    formData.append('message', feedbackMessage);
    // Optionally append category if you have multiple types of feedback

    const result = await submitFeedbackAction(formData);

    if (result.success) {
      setStatusMessage({ type: 'success', text: result.success });
      setFeedbackMessage(''); // Clear textarea
      setTimeout(() => setIsOpen(false), 2000); // Close after 2 seconds
    } else {
      setStatusMessage({ type: 'error', text: result.error || 'Failed to submit feedback.' });
    }
    setIsLoading(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" className="w-full justify-start text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent/50">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="w-5 h-5 mr-3 text-amber-500 dark:text-amber-400"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73-.001 2.813-1.875 1.948-3.375l-7.315-12.721a1.125 1.125 0 0 0-1.948 0L3.753 16.126ZM12 15.75h.007v.008H12v-.008Z" /></svg>
          Feedback
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Submit Feedback</DialogTitle>
          <DialogDescription>
            Help us improve! Share your thoughts, suggestions, or report a bug.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="message">Your Feedback</Label>
              <Textarea
                id="message"
                name="message"
                placeholder="I love this! But..."
                value={feedbackMessage}
                onChange={(e) => setFeedbackMessage(e.target.value)}
                rows={5}
                required
              />
            </div>
          </div>
          <DialogFooter>
            {statusMessage && (
              <p className={`text-sm ${statusMessage.type === 'success' ? 'text-emerald-600 dark:text-emerald-400' : 'text-destructive'} mr-4`}>
                {statusMessage.text}
              </p>
            )}
            <Button type="submit" disabled={isLoading}>
              {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Submit'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
