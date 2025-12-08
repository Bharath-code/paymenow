
import React from 'react';
import type { InvoiceData, InvoiceTheme } from './types';

interface Props {
    data: InvoiceData;
    theme: InvoiceTheme;
    id?: string;
}

export const InvoicePreview: React.FC<Props> = ({ data, theme, id }) => {
    const subtotal = data.items.reduce((acc, item) => acc + (item.quantity * item.rate), 0);
    const tax = subtotal * (data.taxRate / 100);
    const total = subtotal + tax;

    const fontClass = {
        'sans': 'font-sans',
        'serif': 'font-serif',
        'mono': 'font-mono'
    }[theme.font] || 'font-sans';

    return (
        <div id={id} className={`bg-[#ffffff] p-8 md:p-12 min-h-[1000px] text-[#0f172a] ${fontClass}`} style={{ position: 'relative' }}>

            {/* Header */}
            <div className="flex justify-between items-start mb-16">
                <div>
                    {theme.logoUrl ? (
                        <img src={theme.logoUrl} alt="Logo" className="h-16 w-auto mb-6 object-contain" />
                    ) : (
                        <div
                            className="h-12 w-12 mb-6 flex items-center justify-center font-bold text-[#ffffff] text-xl rounded"
                            style={{ backgroundColor: theme.primaryColor }}
                        >
                            {data.from.name.charAt(0)}
                        </div>
                    )}
                    <h1 className="text-4xl font-light text-[#0f172a] mb-2">INVOICE</h1>
                    <p className="text-[#64748b] text-sm font-mono">#{data.invoiceNumber}</p>
                </div>
                <div className="text-right">
                    <h2 className="font-bold text-lg mb-1">{data.from.name}</h2>
                    <p className="text-[#64748b] whitespace-pre-line text-sm">{data.from.address}</p>
                    <p className="text-[#64748b] text-sm mt-2">{data.from.email}</p>
                </div>
            </div>

            {/* Bill To & Details */}
            <div className="flex justify-between items-start mb-16">
                <div>
                    <h3 className="text-xs font-bold text-[#94a3b8] uppercase tracking-widest mb-3">Bill To</h3>
                    <p className="font-bold text-lg mb-1 text-[#1e293b]">{data.to.name}</p>
                    <p className="text-[#64748b] whitespace-pre-line text-sm mb-2">{data.to.address}</p>
                    <p className="text-[#64748b] text-sm">{data.to.email}</p>
                </div>
                <div className="text-right">
                    <div className="mb-4">
                        <h3 className="text-xs font-bold text-[#94a3b8] uppercase tracking-widest mb-1">Date Issue</h3>
                        <p className="font-medium text-[#0f172a]">{data.date}</p>
                    </div>
                    <div>
                        <h3 className="text-xs font-bold text-[#94a3b8] uppercase tracking-widest mb-1">Due Date</h3>
                        <p className="font-medium text-[#0f172a]">{data.dueDate}</p>
                    </div>
                </div>
            </div>

            {/* Table */}
            <div className="mb-12">
                <table className="w-full text-left">
                    <thead>
                        <tr className="border-b-2 border-[#0f172a]">
                            <th className="py-3 text-xs font-bold text-[#0f172a] uppercase tracking-widest">Description</th>
                            <th className="py-3 text-xs font-bold text-[#0f172a] uppercase tracking-widest text-right w-24">Qty</th>
                            <th className="py-3 text-xs font-bold text-[#0f172a] uppercase tracking-widest text-right w-32">Rate</th>
                            <th className="py-3 text-xs font-bold text-[#0f172a] uppercase tracking-widest text-right w-32">Amount</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[#f1f5f9]">
                        {data.items.map((item) => (
                            <tr key={item.id}>
                                <td className="py-4 text-[#334155] font-medium">{item.description}</td>
                                <td className="py-4 text-[#64748b] text-right">{item.quantity}</td>
                                <td className="py-4 text-[#64748b] text-right">${item.rate.toFixed(2)}</td>
                                <td className="py-4 text-[#0f172a] text-right font-bold">${(item.quantity * item.rate).toFixed(2)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Totals */}
            <div className="flex justify-end mb-16">
                <div className="w-64 space-y-3">
                    <div className="flex justify-between text-[#64748b]">
                        <span>Subtotal</span>
                        <span>${subtotal.toFixed(2)}</span>
                    </div>
                    {data.taxRate > 0 && (
                        <div className="flex justify-between text-[#64748b]">
                            <span>Tax ({data.taxRate}%)</span>
                            <span>${tax.toFixed(2)}</span>
                        </div>
                    )}
                    <div className="flex justify-between text-[#0f172a] font-bold text-xl border-t border-[#0f172a] pt-3">
                        <span>Total</span>
                        <span style={{ color: theme.primaryColor }}>${total.toFixed(2)}</span>
                    </div>
                </div>
            </div>

            {/* Footer / Notes */}
            {data.notes && (
                <div className="border-t border-[#f1f5f9] pt-8">
                    <h3 className="text-xs font-bold text-[#94a3b8] uppercase tracking-widest mb-2">Notes</h3>
                    <p className="text-sm text-[#475569] leading-relaxed whitespace-pre-line">{data.notes}</p>
                </div>
            )}

            {/* Branding Footer */}
            <div className="absolute bottom-8 left-12 right-12 text-center">
                <p className="text-xs text-[#cbd5e1] font-medium">Generated with PayMeNow</p>
            </div>

        </div>
    );
};
