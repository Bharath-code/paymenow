'use client'

import { useState, useRef } from 'react'
import { Upload, FileText, Loader2, CheckCircle } from 'lucide-react'
import { parseInvoiceAction } from '@/app/dashboard/invoices/parse-actions'
import { Button } from '@/components/ui/button'

interface InvoiceUploadProps {
  onDataExtracted: (data: any) => void;
}

export function InvoiceUpload({ onDataExtracted }: InvoiceUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    if (file.type !== 'application/pdf') {
      alert("Please upload a PDF invoice.");
      return;
    }

    setFileName(file.name);
    setIsProcessing(true);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const result = await parseInvoiceAction(formData);
      if (result.success) {
        onDataExtracted(result.data);
      } else {
        alert("Failed to parse invoice.");
      }
    } catch (e) {
      console.error(e);
      alert("Error processing file.");
    } finally {
      setIsProcessing(false);
    }
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = () => setIsDragging(false);

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <div
      className={`
        border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors
        ${isDragging ? 'border-primary bg-primary/10' : 'border-border hover:border-primary/50'}
        ${isProcessing ? 'opacity-50 cursor-not-allowed' : ''}
      `}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      onClick={() => !isProcessing && fileInputRef.current?.click()}
    >
      <input
        type="file"
        ref={fileInputRef}
        className="hidden"
        accept="application/pdf"
        onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
      />

      <div className="flex flex-col items-center gap-2 text-sm text-muted-foreground">
        {isProcessing ? (
          <>
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
            <p>Analyzing Invoice...</p>
          </>
        ) : fileName ? (
          <>
            <CheckCircle className="w-8 h-8 text-emerald-500 dark:text-emerald-400" />
            <p className="font-medium text-foreground">{fileName}</p>
            <p className="text-xs">Click or Drag to replace</p>
          </>
        ) : (
          <>
            <Upload className="w-8 h-8 text-primary/70" />
            <p><span className="font-semibold text-primary">Click to upload</span> or drag and drop</p>
            <p className="text-xs text-muted-foreground/70">PDF Invoices only</p>
          </>
        )}
      </div>
    </div>
  )
}
