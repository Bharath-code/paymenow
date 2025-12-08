
import React, { useState } from 'react';
import { InvoiceEditor } from './InvoiceEditor';
import { InvoicePreview } from './InvoicePreview';
import { generatePdf } from '../../../lib/pdf-generator';
import type { InvoiceData, InvoiceTheme } from './types';


const initialData: InvoiceData = {
    invoiceNumber: 'INV-001',
    date: new Date().toISOString().split('T')[0],
    dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    from: {
        name: 'Your Name',
        email: 'you@example.com',
        address: '123 Freelance Way, City, Country',
        details: 'Tax ID: 123-456-789',
    },
    to: {
        name: 'Client Name',
        email: 'client@company.com',
        address: '456 Client St, Metro City',
    },
    items: [
        { id: '1', description: 'Web Design Services', quantity: 10, rate: 85 },
        { id: '2', description: 'Frontend Development', quantity: 20, rate: 95 },
    ],
    notes: 'Thank you for your business! Please pay within 14 days.',
    currency: 'USD',
    taxRate: 0,
};

const initialTheme: InvoiceTheme = {
    primaryColor: '#4f46e5', // Indigo-600
    font: 'sans',
    logoUrl: null,
};

export const InvoiceGenerator: React.FC = () => {
    const [data, setData] = useState<InvoiceData>(initialData);
    const [theme, setTheme] = useState<InvoiceTheme>(initialTheme);
    const [isGenerating, setIsGenerating] = useState(false);

    const handleDownloadPdf = async () => {
        setIsGenerating(true);
        // Yield to main thread to ensure UI updates before heavy PDF generation
        setTimeout(async () => {
            try {
                await generatePdf('invoice-preview', `Invoice-${data.invoiceNumber}`);
            } catch (error) {
                console.error('Failed to generate PDF', error);
                alert('Failed to generate PDF. Please try again.');
            } finally {
                setIsGenerating(false);
            }
        }, 100);
    };

    return (
        <div className="grid lg:grid-cols-2 gap-8 max-w-7xl mx-auto px-4 md:px-6">
            <div className="space-y-6">
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                    <h2 className="text-xl font-bold font-display text-slate-900 mb-6">Edit Invoice</h2>
                    <InvoiceEditor
                        data={data}
                        onChange={setData}
                        theme={theme}
                        onThemeChange={setTheme}
                    />
                </div>

                <div className="bg-indigo-50 rounded-xl p-6 border border-indigo-100">
                    <h3 className="font-bold text-indigo-900 mb-2">Ready to send?</h3>
                    <p className="text-indigo-700 text-sm mb-4">Export your invoice as a high-quality PDF or copy a professional email template.</p>
                    <div className="flex flex-wrap gap-3">
                        <button
                            onClick={handleDownloadPdf}
                            disabled={isGenerating}
                            className="btn-neo bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                            {isGenerating ? 'Generating...' : 'Download PDF'}
                        </button>
                        <button
                            onClick={() => {
                                const subject = `Invoice ${data.invoiceNumber} from ${data.from.name}`;
                                const body = `Hi ${data.to.name},\n\nPlease find attached invoice ${data.invoiceNumber} for ${data.currency} ${data.items.reduce((acc, item) => acc + (item.quantity * item.rate), 0).toFixed(2)}.\n\nDue Date: ${data.dueDate}\n\n${data.notes}\n\nBest regards,\n${data.from.name}`;
                                navigator.clipboard.writeText(`Subject: ${subject}\n\n${body}`);
                                alert('Email draft copied to clipboard!');
                            }}
                            className="btn-neo bg-white text-indigo-600 border border-indigo-200 hover:bg-indigo-50"
                        >
                            Copy Email Draft
                        </button>
                    </div>
                </div>
            </div>

            <div className="lg:sticky lg:top-24 h-fit">
                <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-xl font-bold font-display text-slate-900">Preview</h2>
                    <span className="text-xs font-mono text-slate-400">A4 Format</span>
                </div>
                <div className="shadow-2xl rounded-sm overflow-hidden border border-slate-200 bg-slate-500/5">
                    <InvoicePreview data={data} theme={theme} id="invoice-preview" />
                </div>
            </div>
        </div>
    );
};
