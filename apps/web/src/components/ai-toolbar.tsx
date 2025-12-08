'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Sparkles, Loader2 } from 'lucide-react'
import { rewriteEmailAction } from '@/app/dashboard/reminders/ai-actions'

interface AIToolbarProps {
  currentBody: string;
  onRewrite: (newText: string) => void;
}

export function AIToolbar({ currentBody, onRewrite }: AIToolbarProps) {
  const [isLoading, setIsLoading] = useState<string | null>(null);

  const handleRewrite = async (tone: 'polite' | 'professional' | 'urgent' | 'short') => {
    setIsLoading(tone);
    try {
      const result = await rewriteEmailAction(currentBody, tone);
      if (result.text) {
        onRewrite(result.text);
      }
    } catch (error) {
      console.error("Failed to rewrite:", error);
    } finally {
      setIsLoading(null);
    }
  };

  return (
    <div className="flex items-center gap-2 mt-2 p-2 bg-indigo-50 rounded-md border border-indigo-100">
      <div className="flex items-center text-indigo-600 text-xs font-bold mr-2">
        <Sparkles className="w-3 h-3 mr-1" />
        AI Rewrite
      </div>

      <div className="flex gap-1">
        {(['polite', 'professional', 'urgent', 'short'] as const).map((tone) => (
          <Button
            key={tone}
            type="button"
            variant="ghost"
            size="sm"
            className="h-6 text-xs bg-white hover:bg-indigo-100 text-indigo-700 border border-indigo-200"
            onClick={() => handleRewrite(tone)}
            disabled={!!isLoading}
          >
            {isLoading === tone ? <Loader2 className="w-3 h-3 animate-spin" /> : tone.charAt(0).toUpperCase() + tone.slice(1)}
          </Button>
        ))}
      </div>
    </div>
  )
}
