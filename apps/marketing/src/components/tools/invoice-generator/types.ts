export interface InvoiceItem {
    id: string;
    description: string;
    quantity: number;
    rate: number;
}

export interface InvoiceData {
    invoiceNumber: string;
    date: string;
    dueDate: string;
    from: {
        name: string;
        email: string;
        address: string;
        details: string;
    };
    to: {
        name: string;
        email: string;
        address: string;
    };
    items: InvoiceItem[];
    notes: string;
    currency: string;
    taxRate: number;
}

export interface InvoiceTheme {
    primaryColor: string;
    font: 'sans' | 'serif' | 'mono';
    logoUrl: string | null;
}
