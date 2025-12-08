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
import { createInvoiceAction } from './actions'
import { getClients } from '../clients/actions' // Import getClients
import { InvoiceUpload } from '@/components/invoice-upload'

interface Client {
  id: string;
  name: string;
  email: string;
}

interface AddInvoiceFormProps {
  triggerButton?: React.ReactNode;
}

export function AddInvoiceForm({ triggerButton }: AddInvoiceFormProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [clients, setClients] = useState<Client[]>([])
  const [selectedClientId, setSelectedClientId] = useState<string>('')
  
  // Form States for Auto-fill
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [dueDate, setDueDate] = useState('');

  useEffect(() => {
    async function fetchClients() {
      const fetchedClients = await getClients()
      setClients(fetchedClients)
      if (fetchedClients.length > 0) {
        setSelectedClientId(fetchedClients[0].id)
      }
    }
    fetchClients()
  }, [])

  const handleExtractedData = (data: any) => {
    if (data.invoice_number) setInvoiceNumber(data.invoice_number);
    if (data.amount) setAmount(data.amount.toString());
    if (data.currency) setCurrency(data.currency);
    if (data.due_date) setDueDate(data.due_date);
    
    // Optional: Logic to match client_name to existing clients could go here
  };

  const handleSubmit = async (formData: FormData) => {
    setIsLoading(true)
    try {
      // Manually add selectedClientId to formData as Select doesn't automatically add it
      formData.append('client_id', selectedClientId);
      await createInvoiceAction(formData)
      setIsOpen(false) // Close dialog on success
    } catch (error) {
      console.error("Failed to add invoice:", error)
      // Display error to user
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {triggerButton || <Button onClick={() => setIsOpen(true)}>Add Invoice</Button>}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Add New Invoice</DialogTitle>
          <DialogDescription>
            Upload a PDF to auto-fill, or enter details manually.
          </DialogDescription>
        </DialogHeader>
        
        <div className="mb-4">
            <InvoiceUpload onDataExtracted={handleExtractedData} />
        </div>

        <form action={handleSubmit} className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="client_id" className="text-right">
              Client
            </Label>
            <Select onValueChange={setSelectedClientId} defaultValue={selectedClientId} value={selectedClientId}>
              <SelectTrigger className="col-span-3">
                <SelectValue placeholder="Select a client" />
              </SelectTrigger>
              <SelectContent>
                {clients.map(client => (
                  <SelectItem key={client.id} value={client.id}>{client.name} ({client.email})</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="invoice_number" className="text-right">
              Invoice #
            </Label>
            <Input 
                id="invoice_number" 
                name="invoice_number" 
                placeholder="INV-2023-001" 
                className="col-span-3" 
                value={invoiceNumber}
                onChange={(e) => setInvoiceNumber(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="amount" className="text-right">
              Amount
            </Label>
            <Input 
                id="amount" 
                name="amount" 
                type="number" 
                step="0.01" 
                placeholder="100.00" 
                className="col-span-3" 
                required 
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="currency" className="text-right">
              Currency
            </Label>
            <Input 
                id="currency" 
                name="currency" 
                defaultValue="USD" 
                className="col-span-3" 
                required 
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="due_date" className="text-right">
              Due Date
            </Label>
            <Input 
                id="due_date" 
                name="due_date" 
                type="date" 
                className="col-span-3" 
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="invoice_url" className="text-right">
              Invoice URL
            </Label>
            <Input id="invoice_url" name="invoice_url" type="url" placeholder="https://example.com/invoice.pdf" className="col-span-3" />
          </div>
          
          <DialogFooter>
            <Button type="submit" disabled={isLoading || clients.length === 0}>
              {isLoading ? 'Saving...' : 'Save Invoice'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
