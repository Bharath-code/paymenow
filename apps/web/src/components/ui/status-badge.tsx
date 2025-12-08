'use client'

import { cn } from '@/lib/utils'

interface StatusBadgeProps {
  status: string;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  let colorClass = 'bg-muted text-muted-foreground'; // Default

  switch (status) {
    case 'paid':
    case 'active':
      colorClass = 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-400';
      break;
    case 'overdue':
    case 'failed':
      colorClass = 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-400';
      break;
    case 'pending':
      colorClass = 'bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-400';
      break;
    case 'scheduled':
      colorClass = 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-400';
      break;
    case 'sent':
      colorClass = 'bg-violet-100 text-violet-700 dark:bg-violet-900/50 dark:text-violet-400';
      break;
    case 'cancelled':
      colorClass = 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-400';
      break;
    default:
      colorClass = 'bg-muted text-muted-foreground';
      break;
  }

  return (
    <span
      className={cn(
        "px-2.5 py-0.5 inline-flex text-xs leading-5 font-medium rounded-md capitalize",
        colorClass
      )}
    >
      {status}
    </span>
  )
}
