-- =====================================================
-- PHASE 4.1: REGISTRATION ENHANCEMENTS
-- =====================================================

-- 1. Add metadata column to registrations for visit/gear snapshots
ALTER TABLE registrations 
ADD COLUMN IF NOT EXISTS metadata jsonb NOT NULL DEFAULT '{}'::jsonb;

-- 2. Create waiver_signatures table
CREATE TABLE IF NOT EXISTS waiver_signatures (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    dive_center_id uuid NOT NULL REFERENCES dive_centers(id) ON DELETE CASCADE,
    customer_id uuid REFERENCES customers(id) ON DELETE CASCADE,
    registration_id uuid REFERENCES registrations(id) ON DELETE CASCADE,
    signature_name text NOT NULL,
    signed_at timestamptz NOT NULL DEFAULT now(),
    waiver_version text NOT NULL DEFAULT 'v1',
    created_at timestamptz NOT NULL DEFAULT now()
);

-- 3. Enable RLS
ALTER TABLE waiver_signatures ENABLE ROW LEVEL SECURITY;

-- 4. RLS Policy: Tenant access
CREATE POLICY waiver_signatures_tenant_policy ON waiver_signatures
    FOR ALL
    USING (
        dive_center_id = get_my_dive_center_id()
        OR is_platform_admin()
    )
    WITH CHECK (
        dive_center_id = get_my_dive_center_id()
        OR is_platform_admin()
    );

-- 5. Indexes
CREATE INDEX IF NOT EXISTS idx_waiver_signatures_registration ON waiver_signatures(registration_id);
CREATE INDEX IF NOT EXISTS idx_waiver_signatures_customer ON waiver_signatures(customer_id);
CREATE INDEX IF NOT EXISTS idx_waiver_signatures_center ON waiver_signatures(dive_center_id);
