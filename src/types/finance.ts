export type InvoiceStatus = 'draft' | 'issued' | 'paid' | 'partial' | 'void' | 'refunded';
export type InvoiceSource = 'pos' | 'booking' | 'manual';
export type InvoiceItemType = 'dive' | 'course' | 'rental' | 'retail' | 'room' | 'addon' | 'fee' | 'discount';
export type PaymentMethod = 'cash' | 'card' | 'bank' | 'online' | 'wallet' | 'other';
export type WalletTransactionType = 'credit' | 'debit' | 'refund';
export type CashShiftStatus = 'open' | 'closed';
export type CostCenter = 'boats' | 'compressors' | 'retail' | 'general' | 'staff' | 'fuel' | 'maintenance' | 'other';
export type PaidVia = 'cash' | 'bank' | 'card' | 'other';

export interface Invoice {
    id: string;
    dive_center_id: string;
    invoice_no: string;
    customer_id: string;
    booking_id?: string;
    trip_id?: string;
    source: InvoiceSource;
    status: InvoiceStatus;
    currency: string;
    subtotal: number;
    discount_total: number;
    tax_total: number;
    total: number;
    amount_paid: number;
    balance_due: number;
    issued_at?: string;
    created_by: string;
    created_at: string;
    updated_at: string;
}

export interface InvoiceItem {
    id: string;
    invoice_id: string;
    item_type: InvoiceItemType;
    product_id?: string;
    booking_item_id?: string;
    title: string;
    qty: number;
    unit_price: number;
    discount: number;
    tax_rate: number;
    line_total: number;
}

export interface InvoicePayment {
    id: string;
    invoice_id: string;
    payment_method: PaymentMethod;
    amount: number;
    reference?: string;
    created_by: string;
    created_at: string;
}

export interface CustomerWallet {
    id: string;
    customer_id: string;
    balance: number;
    updated_at: string;
}

export interface WalletTransaction {
    id: string;
    customer_id: string;
    invoice_id?: string;
    type: WalletTransactionType;
    amount: number;
    note?: string;
    created_at: string;
}

export interface CashShift {
    id: string;
    opened_by: string;
    opened_at: string;
    opening_amount: number;
    closed_by?: string;
    closed_at?: string;
    closing_amount?: number;
    expected_amount?: number;
    variance?: number;
    status: CashShiftStatus;
}

export interface ExpenseCategory {
    id: string;
    name: string;
    cost_center: CostCenter;
}

export interface Expense {
    id: string;
    category_id: string;
    amount: number;
    description?: string;
    expense_date: string;
    paid_via: PaidVia;
    receipt_urls: string[];
    created_by: string;
    created_at: string;
}

export interface RevenueStats {
    total_revenue: number;
    revenue_by_category: { category: string; amount: number }[];
    revenue_by_day: { date: string; amount: number }[];
    average_invoice_value: number;
}
