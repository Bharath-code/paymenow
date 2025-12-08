import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { getReminders, deleteReminderAction } from './actions'
import { AddReminderForm } from './add-reminder-form'
import { SendNowButton } from './send-now-button'
import { Button } from '@/components/ui/button'
import { format } from 'date-fns'
import Link from 'next/link'
import { EmptyState } from '@/components/ui/empty-state'
import { StatusBadge } from '@/components/ui/status-badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default async function RemindersPage() {
  const reminders = await getReminders()

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <h1 className="text-xl sm:text-2xl font-bold text-foreground">Your Reminders</h1>
        {reminders.length > 0 && <AddReminderForm />}
      </div>

      {reminders.length === 0 ? (
        <EmptyState
          title="No Reminders Scheduled"
          subtitle="Set up automated reminders to ensure your invoices get paid on time."
        >
          <AddReminderForm triggerButton={
            <Button>
              Schedule Your First Reminder
            </Button>
          } />
        </EmptyState>
      ) : (
        <>
          {/* Mobile Card View */}
          <div className="grid gap-4 md:hidden">
            {reminders.map((reminder) => (
              <Card key={reminder.id}>
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-base">
                        {(reminder.invoices as any)?.clients?.name || 'N/A'}
                      </CardTitle>
                      <p className="text-sm text-muted-foreground">
                        Invoice: {(reminder.invoices as any)?.invoice_number || 'N/A'}
                      </p>
                    </div>
                    <StatusBadge status={reminder.status} />
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Template</span>
                    <span className="capitalize font-medium">{reminder.template_id}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Scheduled</span>
                    <span>{reminder.scheduled_at ? format(new Date(reminder.scheduled_at), 'MMM d, h:mm a') : 'Immediate'}</span>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-2">
                    <SendNowButton reminderId={reminder.id} status={reminder.status} />
                    <Link href={`/dashboard/reminders/${reminder.id}`}>
                      <Button variant="outline" size="sm">View</Button>
                    </Link>
                    <form action={async () => {
                      'use server'
                      await deleteReminderAction(reminder.id)
                    }}>
                      <Button variant="destructive" size="sm">Delete</Button>
                    </form>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Desktop Table View */}
          <div className="hidden md:block bg-card text-card-foreground shadow rounded-lg border border-border overflow-hidden">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Invoice</TableHead>
                    <TableHead>Client</TableHead>
                    <TableHead>Template</TableHead>
                    <TableHead>Scheduled At</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {reminders.map((reminder) => (
                    <TableRow key={reminder.id}>
                      <TableCell className="font-medium">
                        {(reminder.invoices as any)?.invoice_number || 'N/A'}
                      </TableCell>
                      <TableCell>
                        {(reminder.invoices as any)?.clients?.name || 'N/A'}
                      </TableCell>
                      <TableCell className="capitalize">{reminder.template_id}</TableCell>
                      <TableCell>
                        {reminder.scheduled_at ? format(new Date(reminder.scheduled_at), 'MMM d, h:mm a') : 'Immediate'}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={reminder.status} />
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2 items-center">
                          <SendNowButton reminderId={reminder.id} status={reminder.status} />
                          <Link href={`/dashboard/reminders/${reminder.id}`}>
                            <Button variant="outline" size="sm">View</Button>
                          </Link>
                          <form action={async () => {
                            'use server'
                            await deleteReminderAction(reminder.id)
                          }}>
                            <Button variant="destructive" size="sm">Delete</Button>
                          </form>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
