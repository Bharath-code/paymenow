
import React from 'react';
import type { InvoiceData, InvoiceTheme, InvoiceItem } from './types';

interface Props {
    data: InvoiceData;
    onChange: (data: InvoiceData) => void;
    theme: InvoiceTheme;
    onThemeChange: (theme: InvoiceTheme) => void;
}

export const InvoiceEditor: React.FC<Props> = ({ data, onChange, theme, onThemeChange }) => {

    const updateField = (section: keyof InvoiceData | null, field: string, value: any) => {
        if (section && typeof data[section] === 'object' && !Array.isArray(data[section])) {
            onChange({
                ...data,
                [section]: {
                    ...(data[section] as any),
                    [field]: value
                }
            });
        } else {
            onChange({
                ...data,
                [field]: value
            });
        }
    };

    const updateItem = (index: number, field: keyof InvoiceItem, value: any) => {
        const newItems = [...data.items];
        newItems[index] = { ...newItems[index], [field]: value };
        onChange({ ...data, items: newItems });
    };

    const addItem = () => {
        const newItem: InvoiceItem = {
            id: Math.random().toString(36).substr(2, 9),
            description: 'New Item',
            quantity: 1,
            rate: 0
        };
        onChange({ ...data, items: [...data.items, newItem] });
    };

    const removeItem = (index: number) => {
        const newItems = data.items.filter((_, i) => i !== index);
        onChange({ ...data, items: newItems });
    };

    return (
        <div className="space-y-8">
            {/* Branding Section */}
            <section>
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">Branding</h3>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Primary Color</label>
                        <div className="flex items-center gap-2">
                            <input
                                type="color"
                                value={theme.primaryColor}
                                onChange={(e) => onThemeChange({ ...theme, primaryColor: e.target.value })}
                                className="h-10 w-10 rounded cursor-pointer border-0"
                            />
                            <input
                                type="text"
                                value={theme.primaryColor}
                                onChange={(e) => onThemeChange({ ...theme, primaryColor: e.target.value })}
                                className="flex-1 text-sm border-slate-200 rounded-md"
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Logo URL</label>
                        <input
                            type="text"
                            placeholder="https://..."
                            value={theme.logoUrl || ''}
                            onChange={(e) => onThemeChange({ ...theme, logoUrl: e.target.value })}
                            className="w-full text-sm border-slate-200 rounded-md"
                        />
                    </div>
                </div>
            </section>

            <hr className="border-slate-100" />

            {/* From / To */}
            <div className="grid md:grid-cols-2 gap-6">
                <section>
                    <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">From (You)</h3>
                    <div className="space-y-3">
                        <input
                            type="text"
                            placeholder="Your Business Name"
                            value={data.from.name}
                            onChange={(e) => updateField('from', 'name', e.target.value)}
                            className="w-full text-sm font-bold border-slate-200 rounded-md"
                        />
                        <input
                            type="email"
                            placeholder="Email Address"
                            value={data.from.email}
                            onChange={(e) => updateField('from', 'email', e.target.value)}
                            className="w-full text-sm border-slate-200 rounded-md"
                        />
                        <textarea
                            rows={2}
                            placeholder="Address / Details"
                            value={data.from.address}
                            onChange={(e) => updateField('from', 'address', e.target.value)}
                            className="w-full text-sm border-slate-200 rounded-md"
                        />
                    </div>
                </section>

                <section>
                    <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">To (Client)</h3>
                    <div className="space-y-3">
                        <input
                            type="text"
                            placeholder="Client Name"
                            value={data.to.name}
                            onChange={(e) => updateField('to', 'name', e.target.value)}
                            className="w-full text-sm font-bold border-slate-200 rounded-md"
                        />
                        <input
                            type="email"
                            placeholder="Client Email"
                            value={data.to.email}
                            onChange={(e) => updateField('to', 'email', e.target.value)}
                            className="w-full text-sm border-slate-200 rounded-md"
                        />
                        <textarea
                            rows={2}
                            placeholder="Client Address"
                            value={data.to.address}
                            onChange={(e) => updateField('to', 'address', e.target.value)}
                            className="w-full text-sm border-slate-200 rounded-md"
                        />
                    </div>
                </section>
            </div>

            <hr className="border-slate-100" />

            {/* Invoice Details */}
            <section className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Invoice Number</label>
                    <input
                        type="text"
                        value={data.invoiceNumber}
                        onChange={(e) => updateField(null, 'invoiceNumber', e.target.value)}
                        className="w-full text-sm border-slate-200 rounded-md"
                    />
                </div>
                <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Due Date</label>
                    <input
                        type="date"
                        value={data.dueDate}
                        onChange={(e) => updateField(null, 'dueDate', e.target.value)}
                        className="w-full text-sm border-slate-200 rounded-md"
                    />
                </div>
            </section>

            <hr className="border-slate-100" />

            {/* Items */}
            <section>
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">Line Items</h3>
                <div className="space-y-2 mb-4">
                    {data.items.map((item, index) => (
                        <div key={item.id} className="flex gap-2 items-start">
                            <div className="flex-1">
                                <input
                                    type="text"
                                    value={item.description}
                                    onChange={(e) => updateItem(index, 'description', e.target.value)}
                                    placeholder="Description"
                                    className="w-full text-sm border-slate-200 rounded-md mb-1"
                                />
                            </div>
                            <div className="w-20">
                                <input
                                    type="number"
                                    value={item.quantity}
                                    onChange={(e) => updateItem(index, 'quantity', parseFloat(e.target.value) || 0)}
                                    placeholder="Qty"
                                    className="w-full text-sm border-slate-200 rounded-md text-right"
                                />
                            </div>
                            <div className="w-24">
                                <input
                                    type="number"
                                    value={item.rate}
                                    onChange={(e) => updateItem(index, 'rate', parseFloat(e.target.value) || 0)}
                                    placeholder="Rate"
                                    className="w-full text-sm border-slate-200 rounded-md text-right"
                                />
                            </div>
                            <button
                                onClick={() => removeItem(index)}
                                className="p-2 text-slate-400 hover:text-rose-500"
                                title="Remove Item"
                            >
                                &times;
                            </button>
                        </div>
                    ))}
                </div>
                <button
                    onClick={addItem}
                    className="text-sm font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
                >
                    + Add New Item
                </button>
            </section>

            <hr className="border-slate-100" />

            {/* Notes */}
            <section>
                <label className="block text-xs font-bold text-slate-700 mb-1">Notes / Terms</label>
                <textarea
                    rows={3}
                    value={data.notes}
                    onChange={(e) => updateField(null, 'notes', e.target.value)}
                    className="w-full text-sm border-slate-200 rounded-md"
                />
            </section>

        </div>
    );
};
