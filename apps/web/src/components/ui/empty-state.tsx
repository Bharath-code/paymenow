'use client'

import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface EmptyStateProps {
  title: string;
  subtitle: string;
  children?: React.ReactNode;
}

export function EmptyState({ title, subtitle, children }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 bg-card rounded-lg shadow-sm border border-border text-center">
      <div className="p-4 rounded-full bg-muted text-muted-foreground mb-6">
        <Plus className="w-8 h-8" />
      </div>
      <h2 className="text-xl font-semibold text-foreground mb-2">{title}</h2>
      <p className="text-muted-foreground mb-6 max-w-sm">{subtitle}</p>
      {children ? (
        children
      ) : (
        <Button disabled>No Action Defined</Button>
      )}
    </div>
  )
}
