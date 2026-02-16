-- =====================================================
-- PHASE 3: CUSTOMER CRM
-- =====================================================
-- This migration adds customer management functionality:
-- - Customer profiles with contact info
-- - Customer flags (medical, cert, refresher)
-- - Document vault for customer files
-- - Timeline events (placeholder for Phase 4+)
-- =====================================================

-- =====================================================
-- TABLE: customers
-- =====================================================
CREATE TABLE IF NOT EXISTS customers (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    dive_center_id uuid NOT NULL REFERENCES dive_centers(id) ON DELETE CASCADE,
    customer_no text NULL,
    first_name text NOT NULL,
    last_name text NOT NULL,
    full_name text GENERATED ALWAYS AS (trim(first_name || ' ' || last_name)) STORED,
    date_of_birth date NULL,
    gender text NULL CHECK (gender IN ('male', 'female', 'other')),
    nationality text NULL,
    email text NULL,
    phone text NULL,
    address text NULL,
    city text NULL,
    country text NULL,
    emergency_contact_name text NULL,
    emergency_contact_phone text NULL,
    emergency_contact_relationship text NULL,
    notes text NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

-- Indexes for customers
CREATE INDEX idx_customers_dive_center_created ON customers(dive_center_id, created_at DESC);
CREATE INDEX idx_customers_dive_center_name ON customers(dive_center_id, full_name);
CREATE INDEX idx_customers_email ON customers(email) WHERE email IS NOT NULL;
CREATE INDEX idx_customers_phone ON customers(phone) WHERE phone IS NOT NULL;

-- Optional: Unique constraint on email per dive center
-- CREATE UNIQUE INDEX idx_customers_dive_center_email ON customers(dive_center_id, email) WHERE email IS NOT NULL;

-- =====================================================
-- TABLE: customer_flags
-- =====================================================
CREATE TABLE IF NOT EXISTS customer_flags (
    customer_id uuid PRIMARY KEY REFERENCES customers(id) ON DELETE CASCADE,
    dive_center_id uuid NOT NULL REFERENCES dive_centers(id) ON DELETE CASCADE,
    medical_pending boolean NOT NULL DEFAULT false,
    cert_missing boolean NOT NULL DEFAULT false,
    needs_refresher boolean NOT NULL DEFAULT false,
    updated_at timestamptz NOT NULL DEFAULT now()
);

-- Index for customer_flags
CREATE INDEX idx_customer_flags_dive_center ON customer_flags(dive_center_id);

-- =====================================================
-- TABLE: customer_documents
-- =====================================================
CREATE TABLE IF NOT EXISTS customer_documents (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    dive_center_id uuid NOT NULL REFERENCES dive_centers(id) ON DELETE CASCADE,
    customer_id uuid NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    doc_type text NOT NULL CHECK (doc_type IN ('passport_id', 'cert_card', 'insurance', 'doctor_letter', 'other')),
    label text NULL,
    file_path text NOT NULL,
    file_name text NOT NULL,
    mime_type text NULL,
    file_size int NULL,
    uploaded_by uuid NULL REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);

-- Indexes for customer_documents
CREATE INDEX idx_customer_documents_customer ON customer_documents(customer_id, created_at DESC);
CREATE INDEX idx_customer_documents_dive_center_type ON customer_documents(dive_center_id, doc_type);

-- =====================================================
-- TABLE: customer_timeline_events (PLACEHOLDER)
-- =====================================================
CREATE TABLE IF NOT EXISTS customer_timeline_events (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    dive_center_id uuid NOT NULL REFERENCES dive_centers(id) ON DELETE CASCADE,
    customer_id uuid NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    event_type text NOT NULL,
    title text NOT NULL,
    description text NULL,
    metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
    created_by uuid NULL REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);

-- Indexes for customer_timeline_events
CREATE INDEX idx_customer_timeline_customer ON customer_timeline_events(customer_id, created_at DESC);
CREATE INDEX idx_customer_timeline_dive_center ON customer_timeline_events(dive_center_id, created_at DESC);

-- =====================================================
-- TRIGGERS: updated_at
-- =====================================================
CREATE TRIGGER set_customers_updated_at
    BEFORE UPDATE ON customers
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER set_customer_flags_updated_at
    BEFORE UPDATE ON customer_flags
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- TRIGGER: Enforce customer_flags.dive_center_id matches customer
-- =====================================================
CREATE OR REPLACE FUNCTION enforce_customer_flags_dive_center()
RETURNS TRIGGER AS $$
BEGIN
    -- Ensure the dive_center_id matches the customer's dive_center_id
    IF NEW.dive_center_id != (SELECT dive_center_id FROM customers WHERE id = NEW.customer_id) THEN
        RAISE EXCEPTION 'customer_flags.dive_center_id must match customer.dive_center_id';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER enforce_customer_flags_dive_center_trigger
    BEFORE INSERT OR UPDATE ON customer_flags
    FOR EACH ROW
    EXECUTE FUNCTION enforce_customer_flags_dive_center();

-- =====================================================
-- TRIGGER: Enforce customer_documents.dive_center_id matches customer
-- =====================================================
CREATE OR REPLACE FUNCTION enforce_customer_documents_dive_center()
RETURNS TRIGGER AS $$
BEGIN
    -- Ensure the dive_center_id matches the customer's dive_center_id
    IF NEW.dive_center_id != (SELECT dive_center_id FROM customers WHERE id = NEW.customer_id) THEN
        RAISE EXCEPTION 'customer_documents.dive_center_id must match customer.dive_center_id';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER enforce_customer_documents_dive_center_trigger
    BEFORE INSERT OR UPDATE ON customer_documents
    FOR EACH ROW
    EXECUTE FUNCTION enforce_customer_documents_dive_center();

-- =====================================================
-- TRIGGER: Enforce customer_timeline_events.dive_center_id matches customer
-- =====================================================
CREATE OR REPLACE FUNCTION enforce_customer_timeline_dive_center()
RETURNS TRIGGER AS $$
BEGIN
    -- Ensure the dive_center_id matches the customer's dive_center_id
    IF NEW.dive_center_id != (SELECT dive_center_id FROM customers WHERE id = NEW.customer_id) THEN
        RAISE EXCEPTION 'customer_timeline_events.dive_center_id must match customer.dive_center_id';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER enforce_customer_timeline_dive_center_trigger
    BEFORE INSERT OR UPDATE ON customer_timeline_events
    FOR EACH ROW
    EXECUTE FUNCTION enforce_customer_timeline_dive_center();

-- =====================================================
-- RLS POLICIES: customers
-- =====================================================
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their dive center customers"
    ON customers FOR SELECT
    USING (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

CREATE POLICY "Users can insert their dive center customers"
    ON customers FOR INSERT
    WITH CHECK (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

CREATE POLICY "Users can update their dive center customers"
    ON customers FOR UPDATE
    USING (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

CREATE POLICY "Users can delete their dive center customers"
    ON customers FOR DELETE
    USING (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

-- =====================================================
-- RLS POLICIES: customer_flags
-- =====================================================
ALTER TABLE customer_flags ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their dive center customer flags"
    ON customer_flags FOR SELECT
    USING (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

CREATE POLICY "Users can insert their dive center customer flags"
    ON customer_flags FOR INSERT
    WITH CHECK (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

CREATE POLICY "Users can update their dive center customer flags"
    ON customer_flags FOR UPDATE
    USING (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

CREATE POLICY "Users can delete their dive center customer flags"
    ON customer_flags FOR DELETE
    USING (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

-- =====================================================
-- RLS POLICIES: customer_documents
-- =====================================================
ALTER TABLE customer_documents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their dive center customer documents"
    ON customer_documents FOR SELECT
    USING (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

CREATE POLICY "Users can insert their dive center customer documents"
    ON customer_documents FOR INSERT
    WITH CHECK (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

CREATE POLICY "Users can update their dive center customer documents"
    ON customer_documents FOR UPDATE
    USING (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

CREATE POLICY "Users can delete their dive center customer documents"
    ON customer_documents FOR DELETE
    USING (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

-- =====================================================
-- RLS POLICIES: customer_timeline_events
-- =====================================================
ALTER TABLE customer_timeline_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their dive center customer timeline"
    ON customer_timeline_events FOR SELECT
    USING (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

CREATE POLICY "Users can insert their dive center customer timeline"
    ON customer_timeline_events FOR INSERT
    WITH CHECK (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

CREATE POLICY "Users can update their dive center customer timeline"
    ON customer_timeline_events FOR UPDATE
    USING (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

CREATE POLICY "Users can delete their dive center customer timeline"
    ON customer_timeline_events FOR DELETE
    USING (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

-- =====================================================
-- STORAGE BUCKET SETUP (Run separately in Supabase Dashboard or via API)
-- =====================================================
-- Bucket name: customer-documents
-- Path structure: {dive_center_id}/{customer_id}/{doc_type}/{filename}
--
-- Storage policies (apply via Supabase Dashboard > Storage > customer-documents > Policies):
--
-- Policy: "Allow dive center members to read their documents"
-- SELECT: bucket_id = 'customer-documents' AND (storage.foldername(name))[1] = get_my_dive_center_id()::text OR is_platform_admin()
--
-- Policy: "Allow dive center members to insert their documents"
-- INSERT: bucket_id = 'customer-documents' AND (storage.foldername(name))[1] = get_my_dive_center_id()::text OR is_platform_admin()
--
-- Policy: "Allow dive center members to delete their documents"
-- DELETE: bucket_id = 'customer-documents' AND (storage.foldername(name))[1] = get_my_dive_center_id()::text OR is_platform_admin()

-- =====================================================
-- PHASE 3 COMPLETE
-- =====================================================
-- Next steps:
-- 1. Create storage bucket "customer-documents" via Supabase Dashboard
-- 2. Apply storage policies as described above
-- 3. Test customer CRUD operations
-- 4. Test document upload/download
-- 5. Verify RLS isolation between dive centers
