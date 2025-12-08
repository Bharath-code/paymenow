'use client'

import { useState } from 'react'
import { CheckCircle2, Circle, ChevronRight, X } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

interface OnboardingStep {
  id: string;
  label: string;
  isCompleted: boolean;
  href: string;
}

interface OnboardingChecklistProps {
  status: {
    hasClient: boolean;
    hasInvoice: boolean;
    hasReminder: boolean;
    hasProfile: boolean;
  }
}

export function OnboardingChecklist({ status }: OnboardingChecklistProps) {
  const [isVisible, setIsVisible] = useState(true);

  const steps: OnboardingStep[] = [
    { id: 'profile', label: 'Complete Profile', isCompleted: status.hasProfile, href: '/dashboard/settings' },
    { id: 'client', label: 'Add First Client', isCompleted: status.hasClient, href: '/dashboard/clients' },
    { id: 'invoice', label: 'Create Invoice', isCompleted: status.hasInvoice, href: '/dashboard/invoices' },
    { id: 'reminder', label: 'Schedule Reminder', isCompleted: status.hasReminder, href: '/dashboard/reminders' },
  ];

  const completedCount = steps.filter(s => s.isCompleted).length;
  const progress = Math.round((completedCount / steps.length) * 100);

  if (!isVisible || completedCount === steps.length) return null;

  return (
    <Card className="mb-8 bg-card border-border relative overflow-hidden">
      <div className="absolute top-0 right-0 p-2">
        <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground" onClick={() => setIsVisible(false)}>
          <X className="w-4 h-4" />
        </Button>
      </div>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center justify-between text-lg text-foreground">
          <span>🚀 Getting Started</span>
          <span className="text-sm font-normal text-muted-foreground">{progress}% Complete</span>
        </CardTitle>
        <div className="w-full bg-muted h-2 rounded-full mt-2">
          <div className="bg-primary h-2 rounded-full transition-all duration-500" style={{ width: `${progress}%` }}></div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          {steps.map((step) => (
            <Link
              key={step.id}
              href={step.href}
              className={`flex items-center p-3 rounded-lg border transition-all ${step.isCompleted
                  ? 'border-emerald-500/30 bg-emerald-500/10 dark:border-emerald-400/20 dark:bg-emerald-400/5 cursor-default'
                  : 'border-border bg-muted/50 hover:bg-accent hover:border-accent cursor-pointer'
                }`}
            >
              {step.isCompleted ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-500 dark:text-emerald-400 mr-3 flex-shrink-0" />
              ) : (
                <Circle className="w-5 h-5 text-muted-foreground mr-3 flex-shrink-0" />
              )}
              <span className={`flex-1 text-sm font-medium ${step.isCompleted
                  ? 'text-muted-foreground line-through'
                  : 'text-foreground'
                }`}>
                {step.label}
              </span>
              {!step.isCompleted && <ChevronRight className="w-4 h-4 text-muted-foreground" />}
            </Link>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
