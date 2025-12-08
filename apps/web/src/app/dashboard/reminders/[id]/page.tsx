import { getReminderDetails } from './actions'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { format } from 'date-fns'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ChevronLeft, Clock, CheckCircle2, XCircle, AlertCircle } from 'lucide-react'
import { StatusBadge } from '@/components/ui/status-badge'

export default async function ReminderDetailPage({ params }: { params: { id: string } }) {
  const { id } = await params;
  const reminder = await getReminderDetails(id)

  if (!reminder) {
    return (
      <div className="p-8 text-center">
        <h2 className="text-xl font-semibold text-foreground">Reminder not found</h2>
        <Link href="/dashboard/reminders">
          <Button variant="outline" className="mt-4">Back to Reminders</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/reminders">
          <Button variant="ghost" size="icon">
            <ChevronLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-foreground">Reminder Details</h1>
          <p className="text-sm text-muted-foreground">ID: {reminder.id.slice(0, 8)}...</p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Reminder Info */}
        <Card>
          <CardHeader>
            <CardTitle>Configuration</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Status</label>
                <div className="mt-1">
                  <StatusBadge status={reminder.status} />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Template</label>
                <div className="mt-1 capitalize font-medium text-foreground">{reminder.template_id}</div>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Scheduled For</label>
                <div className="mt-1 font-medium text-foreground">
                  {reminder.scheduled_at ? format(new Date(reminder.scheduled_at), 'PPP p') : 'Immediate / Manual'}
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Created At</label>
                <div className="mt-1 text-sm text-muted-foreground">
                  {format(new Date(reminder.created_at), 'PPP')}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Target Info */}
        <Card>
          <CardHeader>
            <CardTitle>Target Client & Invoice</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium text-muted-foreground">Client</label>
              <div className="mt-1 font-bold text-lg text-foreground">{(reminder.invoices as any).clients.name}</div>
              <div className="text-sm text-muted-foreground">{(reminder.invoices as any).clients.email}</div>
            </div>
            <div className="pt-4 border-t border-border">
              <label className="text-sm font-medium text-muted-foreground">Invoice</label>
              <div className="mt-1 flex justify-between items-center">
                <span className="font-mono bg-muted px-2 py-1 rounded text-foreground">{(reminder.invoices as any).invoice_number}</span>
                <span className="font-bold text-foreground">{(reminder.invoices as any).currency} {(reminder.invoices as any).amount}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Activity Log - Evidence Trail */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-primary" />
            Evidence Log
          </CardTitle>
          <CardDescription>Complete history of events for this reminder. Proof that reminders were sent.</CardDescription>
        </CardHeader>
        <CardContent>
          {reminder.logs.length === 0 ? (
            <div className="text-center py-8">
              <AlertCircle className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">No activity recorded yet.</p>
              <p className="text-xs text-muted-foreground mt-1">Events will appear here when the reminder is sent.</p>
            </div>
          ) : (
            <div className="relative border-l-2 border-border ml-4 space-y-6 py-2">
              {reminder.logs.map((log: any) => (
                <div key={log.id} className="ml-6 relative">
                  <span className={`absolute flex items-center justify-center w-8 h-8 rounded-full -left-10 ring-4 ring-background ${log.result === 'success'
                      ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/50 dark:text-emerald-400'
                      : 'bg-red-100 text-red-600 dark:bg-red-900/50 dark:text-red-400'
                    }`}>
                    {log.result === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                  </span>
                  <div className="bg-muted/50 rounded-lg p-4 border border-border">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-foreground">
                        {log.result === 'success' ? 'Email Sent Successfully' : 'Send Attempt Failed'}
                      </h3>
                      {log.channel && (
                        <span className="bg-primary/10 text-primary text-xs font-medium px-2 py-0.5 rounded">
                          {log.channel}
                        </span>
                      )}
                    </div>
                    <time className="block text-sm text-muted-foreground mb-2">
                      {format(new Date(log.sent_at), 'EEEE, MMMM d, yyyy • h:mm a')}
                    </time>
                    {log.error_message && (
                      <p className="text-sm text-destructive bg-destructive/10 rounded p-2 mt-2">
                        Error: {log.error_message}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
