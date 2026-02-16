-- Phase 10: Financial Layer & Reporting
-- Includes POS, Invoicing, Refunds, Wallets, Cash Shifts, and Expenses

-- 1) Invoice Numbering Per Center
CREATE TABLE IF NOT EXISTS public.invoice_sequences (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    dive_center_id UUID NOT NULL REFERENCES public.dive_centers(id) ON DELETE CASCADE UNIQUE,
    prefix TEXT DEFAULT 'INV',
    next_number BIGINT DEFAULT 1,
    padding INT DEFAULT 6,
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- 2) Invoices
CREATE TABLE IF NOT EXISTS public.invoices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    dive_center_id UUID NOT NULL REFERENCES public.dive_centers(id) ON DELETE CASCADE,
    invoice_no TEXT NOT NULL,
    customer_id UUID REFERENCES public.customers(id),
    booking_id UUID REFERENCES public.bookings(id) ON DELETE SET NULL,
    trip_id UUID REFERENCES public.trips(id) ON DELETE SET NULL,
    source TEXT CHECK (source IN ('pos', 'booking', 'manual')) DEFAULT 'pos',
    status TEXT CHECK (status IN ('draft', 'issued', 'paid', 'partial', 'void', 'refunded')) DEFAULT 'draft',
    currency TEXT DEFAULT 'USD',
    subtotal NUMERIC(12,2) DEFAULT 0,
    discount_total NUMERIC(12,2) DEFAULT 0,
    tax_total NUMERIC(12,2) DEFAULT 0,
    total NUMERIC(12,2) DEFAULT 0,
    amount_paid NUMERIC(12,2) DEFAULT 0,
    balance_due NUMERIC(12,2) DEFAULT 0,
    issued_at TIMESTAMPTZ,
    created_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(dive_center_id, invoice_no)
);

CREATE INDEX idx_invoices_dc_date ON public.invoices(dive_center_id, created_at DESC);
CREATE INDEX idx_invoices_customer ON public.invoices(customer_id);

-- 3) Invoice Items
CREATE TABLE IF NOT EXISTS public.invoice_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    dive_center_id UUID NOT NULL REFERENCES public.dive_centers(id) ON DELETE CASCADE,
    invoice_id UUID NOT NULL REFERENCES public.invoices(id) ON DELETE CASCADE,
    item_type TEXT CHECK (item_type IN ('dive', 'course', 'rental', 'retail', 'room', 'addon', 'fee', 'discount')),
    product_id UUID, -- Links to generic product or retail product
    booking_item_id UUID, -- If linked to a specific booking item
    title TEXT NOT NULL,
    qty INT NOT NULL DEFAULT 1,
    unit_price NUMERIC(12,2) NOT NULL DEFAULT 0,
    discount NUMERIC(12,2) DEFAULT 0,
    tax_rate NUMERIC(5,2) DEFAULT 0,
    line_total NUMERIC(12,2) NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 4) Payments
CREATE TABLE IF NOT EXISTS public.invoice_payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    dive_center_id UUID NOT NULL REFERENCES public.dive_centers(id) ON DELETE CASCADE,
    invoice_id UUID NOT NULL REFERENCES public.invoices(id) ON DELETE CASCADE,
    payment_method TEXT CHECK (payment_method IN ('cash', 'card', 'bank', 'online', 'wallet', 'other')),
    amount NUMERIC(12,2) NOT NULL,
    reference TEXT,
    created_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 5) Wallets
CREATE TABLE IF NOT EXISTS public.customer_wallets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    dive_center_id UUID NOT NULL REFERENCES public.dive_centers(id) ON DELETE CASCADE,
    customer_id UUID NOT NULL REFERENCES public.customers(id) ON DELETE CASCADE,
    balance NUMERIC(12,2) DEFAULT 0,
    updated_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(dive_center_id, customer_id)
);

-- 6) Wallet Transactions
CREATE TABLE IF NOT EXISTS public.wallet_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    dive_center_id UUID NOT NULL REFERENCES public.dive_centers(id) ON DELETE CASCADE,
    customer_id UUID NOT NULL REFERENCES public.customers(id) ON DELETE CASCADE,
    invoice_id UUID REFERENCES public.invoices(id) ON DELETE SET NULL,
    type TEXT CHECK (type IN ('credit', 'debit', 'refund')),
    amount NUMERIC(12,2) NOT NULL,
    note TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 7) Cash Shifts
CREATE TABLE IF NOT EXISTS public.cash_shifts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    dive_center_id UUID NOT NULL REFERENCES public.dive_centers(id) ON DELETE CASCADE,
    opened_by UUID NOT NULL REFERENCES auth.users(id),
    opened_at TIMESTAMPTZ DEFAULT now(),
    opening_amount NUMERIC(12,2) DEFAULT 0,
    closed_by UUID REFERENCES auth.users(id),
    closed_at TIMESTAMPTZ,
    closing_amount NUMERIC(12,2),
    expected_amount NUMERIC(12,2),
    variance NUMERIC(12,2),
    status TEXT CHECK (status IN ('open', 'closed')) DEFAULT 'open'
);

-- 8) Expenses
CREATE TABLE IF NOT EXISTS public.expense_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    dive_center_id UUID NOT NULL REFERENCES public.dive_centers(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    cost_center TEXT CHECK (cost_center IN ('boats', 'compressors', 'retail', 'general', 'staff', 'fuel', 'maintenance', 'other')) DEFAULT 'general',
    UNIQUE(dive_center_id, name)
);

CREATE TABLE IF NOT EXISTS public.expenses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    dive_center_id UUID NOT NULL REFERENCES public.dive_centers(id) ON DELETE CASCADE,
    category_id UUID REFERENCES public.expense_categories(id),
    amount NUMERIC(12,2) NOT NULL,
    description TEXT,
    expense_date DATE DEFAULT current_date,
    paid_via TEXT CHECK (paid_via IN ('cash', 'bank', 'card', 'other')),
    receipt_urls TEXT[] DEFAULT '{}',
    created_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 9) Function to generate invoice numbers
CREATE OR REPLACE FUNCTION public.generate_invoice_number()
RETURNS TRIGGER AS $$
DECLARE
    v_prefix TEXT;
    v_next BIGINT;
    v_padding INT;
BEGIN
    -- Get sequence settings or create default
    INSERT INTO public.invoice_sequences (dive_center_id)
    VALUES (NEW.dive_center_id)
    ON CONFLICT (dive_center_id) DO NOTHING;
    
    SELECT prefix, next_number, padding 
    INTO v_prefix, v_next, v_padding
    FROM public.invoice_sequences 
    WHERE dive_center_id = NEW.dive_center_id
    FOR UPDATE;

    -- Format number
    NEW.invoice_no := v_prefix || '-' || LPAD(v_next::TEXT, v_padding, '0');
    
    -- Increment next_number
    UPDATE public.invoice_sequences 
    SET next_number = v_next + 1, updated_at = now()
    WHERE dive_center_id = NEW.dive_center_id;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-generate invoice number on INSERT if not provided
CREATE TRIGGER tr_generate_invoice_no
BEFORE INSERT ON public.invoices
FOR EACH ROW
WHEN (NEW.invoice_no IS NULL OR NEW.invoice_no = '')
EXECUTE FUNCTION public.generate_invoice_number();

-- 10) RLS POLICIES

-- Enable RLS
ALTER TABLE public.invoice_sequences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoice_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoice_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customer_wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wallet_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cash_shifts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expense_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;

-- Utility function to get my dive center ID (defined in previous phases but ensuring access)
-- Assuming it exists as get_my_dive_center_id()

DO $$ 
DECLARE
    t text;
BEGIN
    FOR t IN 
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name IN (
            'invoice_sequences', 'invoices', 'invoice_items', 'invoice_payments', 
            'customer_wallets', 'wallet_transactions', 'cash_shifts', 
            'expense_categories', 'expenses'
        )
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS "dc_access" ON public.%I', t);
        EXECUTE format('CREATE POLICY "dc_access" ON public.%I FOR ALL USING ((dive_center_id = get_my_dive_center_id()) OR is_platform_admin())', t);
    END LOOP;
END $$;

-- Specifically check for voiding/closing restriction (Owners/Managers only)
-- We'll implement this logic in the application layer for now but could be added here if roles table exists.

-- Default categories for new centers
CREATE OR REPLACE FUNCTION public.init_dc_financials()
RETURNS TRIGGER AS $$
BEGIN
    -- Default expense categories
    INSERT INTO public.expense_categories (dive_center_id, name, cost_center) VALUES
    (NEW.id, 'Boat Fuel', 'fuel'),
    (NEW.id, 'Staff Salary', 'staff'),
    (NEW.id, 'Rent & Utilities', 'general'),
    (NEW.id, 'Machine Parts', 'maintenance'),
    (NEW.id, 'Inventory Purchase', 'retail');
    
    -- Default invoice sequence
    INSERT INTO public.invoice_sequences (dive_center_id, prefix, next_number, padding)
    VALUES (NEW.id, 'INV', 1, 6);
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tr_init_dc_financials
AFTER INSERT ON public.dive_centers
FOR EACH ROW 
EXECUTE FUNCTION public.init_dc_financials();
