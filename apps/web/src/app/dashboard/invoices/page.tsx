import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { getInvoices, deleteInvoiceAction } from './actions'
import { getPaymentPrediction } from './prediction-actions'
import { AddInvoiceForm } from './add-invoice-form'
import { GenerateLinkButton } from './generate-link-button'
import { Button } from '@/components/ui/button'
import { format } from 'date-fns'
import { EmptyState } from '@/components/ui/empty-state'
import { StatusBadge } from '@/components/ui/status-badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default async function InvoicesPage() {
  const invoices = await getInvoices()

  // Pre-fetch all predictions in parallel for better performance
  const predictions = await Promise.all(
    invoices.map(invoice => getPaymentPrediction(invoice.id))
  )

  // Create a map for quick lookup
  const predictionMap = new Map(
    invoices.map((invoice, index) => [invoice.id, predictions[index]])
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <h1 className="text-xl sm:text-2xl font-bold text-foreground">Your Invoices</h1>
        {invoices.length > 0 && <AddInvoiceForm />}
      </div>

      {invoices.length === 0 ? (
        <EmptyState
          title="No Invoices Yet"
          subtitle="Start by creating your first invoice to send to your clients."
        >
          <AddInvoiceForm triggerButton={
            <Button>
              Create Your First Invoice
            </Button>
          } />
        </EmptyState>
      ) : (
        <>
          {/* Mobile Card View */}
          <div className="grid gap-4 md:hidden">
            {invoices.map((invoice) => {
              const existingLink = (invoice.payment_links as any[])?.[0]?.payment_link_url;
              const prediction = predictionMap.get(invoice.id);

              return (
                <Card key={invoice.id}>
                  <CardHeader className="pb-2">
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-base">
                          {(invoice.clients as any)?.name || 'N/A'}
                        </CardTitle>
                        <p className="text-sm text-muted-foreground">
                          {invoice.invoice_number || 'No invoice #'}
                        </p>
                      </div>
                      <StatusBadge status={invoice.status} />
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Amount</span>
                      <span className="font-semibold">{invoice.currency} {invoice.amount}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Due Date</span>
                      <span>{invoice.due_date ? format(new Date(invoice.due_date), 'MMM d, yyyy') : 'N/A'}</span>
                    </div>
                    {prediction?.predictedDate && (
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Est. Payment</span>
                        <span>{format(new Date(prediction.predictedDate), 'MMM d, yyyy')}</span>
                      </div>
                    )}
                    <div className="flex gap-2 pt-2">
                      <GenerateLinkButton invoiceId={invoice.id} existingLink={existingLink} />
                      <form action={async () => {
                        'use server'
                        await deleteInvoiceAction(invoice.id)
                      }}>
                        <Button variant="destructive" size="sm">Delete</Button>
                      </form>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>

          {/* Desktop Table View */}
          <div className="hidden md:block bg-card text-card-foreground shadow rounded-lg border border-border overflow-hidden">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Client</TableHead>
                    <TableHead>Invoice #</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Due Date</TableHead>
                    <TableHead>Payment Link</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Predicted</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {invoices.map((invoice) => {
                    const existingLink = (invoice.payment_links as any[])?.[0]?.payment_link_url;
                    const prediction = predictionMap.get(invoice.id);

                    return (
                      <TableRow key={invoice.id}>
                        <TableCell className="font-medium">
                          {(invoice.clients as any)?.name || 'N/A'}
                        </TableCell>
                        <TableCell>{invoice.invoice_number || 'N/A'}</TableCell>
                        <TableCell>{invoice.currency} {invoice.amount}</TableCell>
                        <TableCell>
                          {invoice.due_date ? format(new Date(invoice.due_date), 'MMM d') : 'N/A'}
                        </TableCell>
                        <TableCell>
                          <GenerateLinkButton invoiceId={invoice.id} existingLink={existingLink} />
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={invoice.status} />
                        </TableCell>
                        <TableCell>
                          {prediction?.predictedDate ? (
                            <span className="text-sm text-muted-foreground">
                              {format(new Date(prediction.predictedDate), 'MMM d')}
                            </span>
                          ) : (
                            <span className="text-sm text-muted-foreground">-</span>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <form action={async () => {
                            'use server'
                            await deleteInvoiceAction(invoice.id)
                          }}>
                            <Button variant="destructive" size="sm">Delete</Button>
                          </form>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
