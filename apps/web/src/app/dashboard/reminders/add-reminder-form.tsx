'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { createReminderAction } from './actions'
import { getUnpaidInvoices } from '../invoices/actions'
import { getProfile } from '../settings/actions'
import { getClients } from '../clients/actions'
import { EmailPreview } from '@/components/email-preview'
import { AIToolbar } from '@/components/ai-toolbar'

interface Invoice {
  id: string;
  invoice_number: string;
  amount: number;
  currency: string;
  status?: string;
  client_id: string;
  clients: { name: string; email?: string } | { name: string; email?: string }[];
}

// Helper to safely get client name from invoice
function getClientName(invoice: Invoice | undefined): string {
  if (!invoice) return 'Client'
  const clients = invoice.clients
  if (Array.isArray(clients)) {
    return clients[0]?.name || 'Client'
  }
  return clients?.name || 'Client'
}

interface Client {
  id: string;
  name: string;
  email: string;
}

interface AddReminderFormProps {
  triggerButton?: React.ReactNode;
}

export function AddReminderForm({ triggerButton }: AddReminderFormProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [clients, setClients] = useState<Client[]>([])
  const [profile, setProfile] = useState<any>(null)

  const [selectedClientId, setSelectedClientId] = useState<string>('all')

  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string>('')
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('friendly')
  const [customBody, setCustomBody] = useState<string>('')

  useEffect(() => {
    async function fetchData() {
      try {
        console.log('Fetching reminder data...')
        const [fetchedInvoices, fetchedProfile, fetchedClients] = await Promise.all([
          getUnpaidInvoices(),
          getProfile(),
          getClients()
        ])

        console.log('Data fetched:', {
          invoices: fetchedInvoices?.length,
          clients: fetchedClients?.length,
          profile: !!fetchedProfile
        })

        if (fetchedInvoices) setInvoices(fetchedInvoices as Invoice[])
        if (fetchedProfile) setProfile(fetchedProfile)
        if (fetchedClients) setClients(fetchedClients)

        if (fetchedInvoices && fetchedInvoices.length > 0) {
          setSelectedInvoiceId((fetchedInvoices[0] as Invoice).id)
        }
      } catch (error) {
        console.error('Error fetching reminder data:', error)
      }
    }
    if (isOpen) {
      fetchData()
    }
  }, [isOpen])

  // Reset custom body when template changes, or keep it? 
  // Usually resetting is safer so they don't get stuck with an old rewrite.
  useEffect(() => {
    setCustomBody('')
  }, [selectedTemplateId])

  const handleSubmit = async (formData: FormData) => {
    setIsLoading(true)
    try {
      formData.append('invoice_id', selectedInvoiceId);
      formData.append('template_id', selectedTemplateId);
      // TODO: In a real app, we'd also send 'customBody' to be saved/sent
      await createReminderAction(formData)
      setIsOpen(false)
    } catch (error) {
      console.error("Failed to add reminder:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const selectedInvoice = invoices.find(i => i.id === selectedInvoiceId);

  // Placeholder for initial body text to feed into AI if customBody is empty
  // In a real app, we'd extract the raw text from the selected template
  const currentBodyText = customBody || `Hi ${getClientName(selectedInvoice)}, just checking in on Invoice #${selectedInvoice?.invoice_number}...`

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {triggerButton || <Button onClick={() => setIsOpen(true)}>Add Reminder</Button>}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[900px]">
        <DialogHeader>
          <DialogTitle>Schedule Reminder</DialogTitle>
          <DialogDescription>
            Choose an invoice and template. See the live preview on the right.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 py-4">
          {/* Left: Form */}
          <form id="reminder-form" action={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="client_filter">Filter by Client</Label>
              <Select onValueChange={setSelectedClientId} defaultValue="all" value={selectedClientId}>
                <SelectTrigger>
                  <SelectValue placeholder="All Clients" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Clients</SelectItem>
                  {clients.map(client => (
                    <SelectItem key={client.id} value={client.id}>{client.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="invoice_id">Select Invoice</Label>
              <Select onValueChange={setSelectedInvoiceId} defaultValue={selectedInvoiceId} value={selectedInvoiceId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select an invoice" />
                </SelectTrigger>
                <SelectContent>
                  {invoices.filter(inv => {
                    if (selectedClientId === 'all') return true;
                    return inv.client_id === selectedClientId;
                  }).length === 0 ? (
                    <SelectItem value="none" disabled>No unpaid invoices</SelectItem>
                  ) : (
                    invoices
                      .filter(inv => {
                        if (selectedClientId === 'all') return true;
                        return inv.client_id === selectedClientId;
                      })
                      .map(invoice => (
                        <SelectItem key={invoice.id} value={invoice.id}>
                          {getClientName(invoice)} • #{invoice.invoice_number || 'N/A'} • {invoice.currency} {Number(invoice.amount).toLocaleString()}
                        </SelectItem>
                      ))
                  )}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="template_id">Email Tone</Label>
              <Select onValueChange={setSelectedTemplateId} defaultValue={selectedTemplateId} value={selectedTemplateId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a template" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="friendly">Friendly (Standard)</SelectItem>
                  <SelectItem value="firm">Firm (Overdue)</SelectItem>
                  <SelectItem value="final">Final Notice (Serious)</SelectItem>
                </SelectContent>
              </Select>

              {/* AI Toolbar */}
              <AIToolbar
                currentBody={currentBodyText}
                onRewrite={setCustomBody}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="scheduled_at">Schedule Send Time</Label>
              <Input id="scheduled_at" name="scheduled_at" type="datetime-local" />
              <p className="text-xs text-muted-foreground">Leave blank to send immediately.</p>
            </div>
          </form>

          {/* Right: Preview */}
          <div className="bg-muted rounded-lg p-4 flex items-center justify-center">
            <div className="w-full max-w-sm transform scale-90 origin-top">
              <EmailPreview
                templateId={selectedTemplateId}
                clientName={getClientName(selectedInvoice)}
                invoiceNumber={selectedInvoice?.invoice_number || ''}
                amount={selectedInvoice?.amount?.toString() || ''}
                currency={selectedInvoice?.currency || ''}
                brandColor={profile?.brand_color}
                logoUrl={profile?.avatar_url}
                senderName={profile?.full_name}
                customBody={customBody}
              />
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button type="submit" form="reminder-form" disabled={isLoading || invoices.length === 0}>
            {isLoading ? 'Scheduling...' : 'Schedule Reminder'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
