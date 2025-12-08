'use client'

import { getEmailTemplate } from "@/utils/templates"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface EmailPreviewProps {
  templateId: string;
  clientName: string;
  invoiceNumber: string;
  amount: string;
  currency: string;
  brandColor: string;
  logoUrl?: string;
  senderName: string;
  customBody?: string;
}

export function EmailPreview({
  templateId,
  clientName,
  invoiceNumber,
  amount,
  currency,
  brandColor,
  logoUrl,
  senderName,
  customBody
}: EmailPreviewProps) {
  const { subject, html } = getEmailTemplate(templateId, {
    clientName: clientName || '[Client Name]',
    invoiceNumber: invoiceNumber || '000',
    amount: amount || '0.00',
    currency: currency || 'USD',
    dueDate: new Date().toLocaleDateString(),
    paymentLink: '#',
    brandColor: brandColor || '#4f46e5',
    logoUrl,
    senderName: senderName || 'Your Company',
    overrideBody: customBody
  });

  return (
    <Card className="h-full overflow-hidden bg-slate-50 border-l-4" style={{ borderLeftColor: brandColor }}>
      <CardHeader className="bg-white border-b pb-2">
        <CardTitle className="text-xs font-bold text-slate-400 uppercase tracking-wider">Live Preview</CardTitle>
        <div className="text-sm font-medium text-slate-800 truncate">
          <span className="text-slate-500">Subject:</span> {subject}
        </div>
      </CardHeader>
      <CardContent className="p-6 overflow-auto max-h-[500px]">
        <div 
          className="email-preview-content shadow-sm"
          dangerouslySetInnerHTML={{ __html: html }} 
        />
      </CardContent>
    </Card>
  )
}
