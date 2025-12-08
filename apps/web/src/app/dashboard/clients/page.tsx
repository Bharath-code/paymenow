import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { getClients, deleteClientAction } from './actions'
import { AddClientForm } from './add-client-form'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default async function ClientsPage() {
  const clients = await getClients()

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <h1 className="text-xl sm:text-2xl font-bold text-foreground">Your Clients</h1>
        {clients.length > 0 && <AddClientForm />}
      </div>

      {clients.length === 0 ? (
        <EmptyState
          title="No Clients Yet"
          subtitle="Start by adding your first client to send them invoices and reminders."
        >
          <AddClientForm triggerButton={
            <Button>
              Add Your First Client
            </Button>
          } />
        </EmptyState>
      ) : (
        <>
          {/* Mobile Card View */}
          <div className="grid gap-4 md:hidden">
            {clients.map((client) => (
              <Card key={client.id}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">{client.name}</CardTitle>
                  <p className="text-sm text-muted-foreground">{client.email}</p>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Currency</span>
                    <span className="font-medium">{client.currency}</span>
                  </div>
                  <form action={async () => {
                    'use server'
                    await deleteClientAction(client.id)
                  }}>
                    <Button variant="destructive" size="sm" className="w-full">Delete</Button>
                  </form>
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
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Currency</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {clients.map((client) => (
                    <TableRow key={client.id}>
                      <TableCell className="font-medium">{client.name}</TableCell>
                      <TableCell>{client.email}</TableCell>
                      <TableCell>{client.currency}</TableCell>
                      <TableCell className="text-right">
                        <form action={async () => {
                          'use server'
                          await deleteClientAction(client.id)
                        }}>
                          <Button variant="destructive" size="sm">Delete</Button>
                        </form>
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
