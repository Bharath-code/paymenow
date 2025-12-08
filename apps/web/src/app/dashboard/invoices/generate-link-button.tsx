'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { generatePaymentLinkAction } from './payment-actions'
import { Loader2 } from 'lucide-react'

export function GenerateLinkButton({ invoiceId, existingLink }: { invoiceId: string, existingLink?: string | null }) {
  const [isLoading, setIsLoading] = useState(false)
  const [link, setLink] = useState<string | null>(existingLink || null)

  const handleGenerate = async () => {
    setIsLoading(true)
    try {
      const url = await generatePaymentLinkAction(invoiceId)
      setLink(url)
    } catch (error) {
      alert("Failed to generate link")
    } finally {
      setIsLoading(false)
    }
  }

  if (link) {
    return (
      <div className="flex items-center gap-2">
        <a href={link} target="_blank" rel="noopener noreferrer" className="text-xs text-primary underline">
          Pay Link
        </a>
        <Button
          variant="ghost"
          size="sm"
          className="h-6 text-xs"
          onClick={() => {
            navigator.clipboard.writeText(link);
            alert("Copied!");
          }}
        >
          Copy
        </Button>
      </div>
    )
  }

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleGenerate}
      disabled={isLoading}
      className="h-8 text-xs"
    >
      {isLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : 'Create Link'}
    </Button>
  )
}
