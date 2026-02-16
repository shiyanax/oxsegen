-- =====================================================
-- PHASE 4: REGISTRATION SYSTEM
-- =====================================================
-- Tables: registration_links, registrations, registration_events
-- RLS: Full tenant isolation + public token validation
-- Functions: Token hashing and validation helpers
-- =====================================================

-- =====================================================
-- 1. ADD PUBLIC SLUG TO DIVE CENTERS
-- =====================================================
ALTER TABLE dive_centers 
ADD COLUMN IF NOT EXISTS public_slug text UNIQUE;

-- Create index for slug lookups
CREATE INDEX IF NOT EXISTS idx_dive_centers_public_slug 
ON dive_centers(public_slug) WHERE public_slug IS NOT NULL;

-- =====================================================
-- 2. REGISTRATION LINKS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS registration_links (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    dive_center_id uuid NOT NULL REFERENCES dive_centers(id) ON DELETE CASCADE,
    slug text NOT NULL,
    token_hash text NOT NULL,
    token_hint text NULL,
    status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'revoked', 'expired')),
    expires_at timestamptz NULL,
    max_uses int NULL,
    uses_count int NOT NULL DEFAULT 0,
    created_by uuid NULL REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    
    CONSTRAINT valid_max_uses CHECK (max_uses IS NULL OR max_uses > 0),
    CONSTRAINT valid_uses_count CHECK (uses_count >= 0)
);

-- Indexes
CREATE UNIQUE INDEX IF NOT EXISTS idx_registration_links_slug 
ON registration_links(slug);

CREATE INDEX IF NOT EXISTS idx_registration_links_center_status 
ON registration_links(dive_center_id, status);

CREATE INDEX IF NOT EXISTS idx_registration_links_token_hash 
ON registration_links(token_hash);

-- =====================================================
-- 3. REGISTRATIONS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS registrations (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    dive_center_id uuid NOT NULL REFERENCES dive_centers(id) ON DELETE CASCADE,
    source text NOT NULL DEFAULT 'online' CHECK (source IN ('online', 'walk_in')),
    status text NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted', 'reviewed', 'converted', 'cancelled')),
    
    -- Dates
    arrival_date date NULL,
    departure_date date NULL,
    
    -- Personal Info
    full_name text NOT NULL,
    first_name text NULL,
    last_name text NULL,
    date_of_birth date NULL,
    nationality text NULL,
    
    -- Contact
    email text NULL,
    phone text NULL,
    address text NULL,
    
    -- Emergency Contact
    emergency_contact_name text NULL,
    emergency_contact_phone text NULL,
    
    -- Diving Info
    certification_level text NULL,
    cert_agency text NULL,
    last_dive_date date NULL,
    nitrox_certified boolean NULL,
    
    -- Medical
    medical_questions jsonb NOT NULL DEFAULT '{}'::jsonb,
    medical_requires_doctor boolean NOT NULL DEFAULT false,
    
    -- Consent
    marketing_consent boolean NOT NULL DEFAULT false,
    
    -- Notes
    notes text NULL,
    
    -- Link to CRM
    created_customer_id uuid NULL REFERENCES customers(id) ON DELETE SET NULL,
    
    -- Metadata
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    
    CONSTRAINT valid_dates CHECK (
        arrival_date IS NULL OR 
        departure_date IS NULL OR 
        departure_date >= arrival_date
    )
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_registrations_center_created 
ON registrations(dive_center_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_registrations_center_status 
ON registrations(dive_center_id, status);

CREATE INDEX IF NOT EXISTS idx_registrations_center_source 
ON registrations(dive_center_id, source);

CREATE INDEX IF NOT EXISTS idx_registrations_customer 
ON registrations(created_customer_id) WHERE created_customer_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_registrations_email 
ON registrations(dive_center_id, email) WHERE email IS NOT NULL;

-- =====================================================
-- 4. REGISTRATION EVENTS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS registration_events (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    dive_center_id uuid NOT NULL REFERENCES dive_centers(id) ON DELETE CASCADE,
    registration_id uuid NOT NULL REFERENCES registrations(id) ON DELETE CASCADE,
    event_type text NOT NULL CHECK (event_type IN (
        'submitted', 
        'email_sent', 
        'customer_created', 
        'customer_matched',
        'duplicate_matched',
        'status_changed',
        'reviewed'
    )),
    metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
    created_at timestamptz NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_registration_events_registration 
ON registration_events(registration_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_registration_events_center 
ON registration_events(dive_center_id, created_at DESC);

-- =====================================================
-- 5. HELPER FUNCTIONS
-- =====================================================

-- Function to hash tokens (using SHA-256)
CREATE OR REPLACE FUNCTION hash_registration_token(raw_token text)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    RETURN encode(digest(raw_token || current_setting('app.token_salt', true), 'sha256'), 'hex');
EXCEPTION
    WHEN OTHERS THEN
        -- Fallback if salt not configured
        RETURN encode(digest(raw_token, 'sha256'), 'hex');
END;
$$;

-- Function to validate registration link
CREATE OR REPLACE FUNCTION validate_registration_link(
    p_slug text,
    p_token_hash text
)
RETURNS TABLE (
    valid boolean,
    dive_center_id uuid,
    center_name text,
    link_id uuid,
    expires_at timestamptz,
    max_uses int,
    uses_count int
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_link record;
    v_center record;
BEGIN
    -- Find the link
    SELECT rl.* INTO v_link
    FROM registration_links rl
    WHERE rl.slug = p_slug
      AND rl.token_hash = p_token_hash
      AND rl.status = 'active'
      AND (rl.expires_at IS NULL OR rl.expires_at > now())
      AND (rl.max_uses IS NULL OR rl.uses_count < rl.max_uses);
    
    IF NOT FOUND THEN
        RETURN QUERY SELECT false, NULL::uuid, NULL::text, NULL::uuid, NULL::timestamptz, NULL::int, NULL::int;
        RETURN;
    END IF;
    
    -- Get center info
    SELECT dc.id, dc.name INTO v_center
    FROM dive_centers dc
    WHERE dc.id = v_link.dive_center_id;
    
    RETURN QUERY SELECT 
        true,
        v_center.id,
        v_center.name,
        v_link.id,
        v_link.expires_at,
        v_link.max_uses,
        v_link.uses_count;
END;
$$;

-- Function to increment link usage
CREATE OR REPLACE FUNCTION increment_link_usage(p_link_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    UPDATE registration_links
    SET uses_count = uses_count + 1,
        updated_at = now()
    WHERE id = p_link_id;
END;
$$;

-- =====================================================
-- 6. TRIGGERS
-- =====================================================

-- Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$;

CREATE TRIGGER update_registration_links_updated_at
    BEFORE UPDATE ON registration_links
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_registrations_updated_at
    BEFORE UPDATE ON registrations
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- 7. ROW LEVEL SECURITY
-- =====================================================

-- Enable RLS
ALTER TABLE registration_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE registration_events ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- RLS POLICIES: registration_links
-- =====================================================

-- SELECT: Tenant members + platform admins
CREATE POLICY registration_links_select_policy ON registration_links
    FOR SELECT
    USING (
        dive_center_id = get_my_dive_center_id()
        OR is_platform_admin()
    );

-- INSERT: Tenant members + platform admins
CREATE POLICY registration_links_insert_policy ON registration_links
    FOR INSERT
    WITH CHECK (
        dive_center_id = get_my_dive_center_id()
        OR is_platform_admin()
    );

-- UPDATE: Tenant members + platform admins
CREATE POLICY registration_links_update_policy ON registration_links
    FOR UPDATE
    USING (
        dive_center_id = get_my_dive_center_id()
        OR is_platform_admin()
    )
    WITH CHECK (
        dive_center_id = get_my_dive_center_id()
        OR is_platform_admin()
    );

-- DELETE: Tenant members + platform admins
CREATE POLICY registration_links_delete_policy ON registration_links
    FOR DELETE
    USING (
        dive_center_id = get_my_dive_center_id()
        OR is_platform_admin()
    );

-- =====================================================
-- RLS POLICIES: registrations
-- =====================================================

-- SELECT: Tenant members + platform admins
CREATE POLICY registrations_select_policy ON registrations
    FOR SELECT
    USING (
        dive_center_id = get_my_dive_center_id()
        OR is_platform_admin()
    );

-- INSERT: Tenant members (walk-in) + service role (online via Edge Function)
-- Note: Online inserts will be done via Edge Function with service role
CREATE POLICY registrations_insert_policy ON registrations
    FOR INSERT
    WITH CHECK (
        dive_center_id = get_my_dive_center_id()
        OR is_platform_admin()
    );

-- UPDATE: Tenant members + platform admins
CREATE POLICY registrations_update_policy ON registrations
    FOR UPDATE
    USING (
        dive_center_id = get_my_dive_center_id()
        OR is_platform_admin()
    )
    WITH CHECK (
        dive_center_id = get_my_dive_center_id()
        OR is_platform_admin()
    );

-- DELETE: Tenant members + platform admins
CREATE POLICY registrations_delete_policy ON registrations
    FOR DELETE
    USING (
        dive_center_id = get_my_dive_center_id()
        OR is_platform_admin()
    );

-- =====================================================
-- RLS POLICIES: registration_events
-- =====================================================

-- SELECT: Tenant members + platform admins
CREATE POLICY registration_events_select_policy ON registration_events
    FOR SELECT
    USING (
        dive_center_id = get_my_dive_center_id()
        OR is_platform_admin()
    );

-- INSERT: Tenant members + platform admins + service role
CREATE POLICY registration_events_insert_policy ON registration_events
    FOR INSERT
    WITH CHECK (
        dive_center_id = get_my_dive_center_id()
        OR is_platform_admin()
    );

-- =====================================================
-- 8. COMMENTS
-- =====================================================

COMMENT ON TABLE registration_links IS 'Public registration links with token-based access';
COMMENT ON TABLE registrations IS 'Customer registration submissions (online + walk-in)';
COMMENT ON TABLE registration_events IS 'Audit trail for registration lifecycle events';

COMMENT ON FUNCTION hash_registration_token IS 'Hash a raw token using SHA-256 with optional salt';
COMMENT ON FUNCTION validate_registration_link IS 'Validate a registration link by slug and token hash';
COMMENT ON FUNCTION increment_link_usage IS 'Increment the usage counter for a registration link';

-- =====================================================
-- PHASE 4 MIGRATION COMPLETE
-- =====================================================
-- Next steps:
-- 1. Set app.token_salt in Supabase dashboard (optional but recommended)
-- 2. Deploy Edge Functions: validate-registration-link, submit-registration
-- 3. Configure email provider secrets in Edge Functions
-- 4. Test public registration flow
-- =====================================================
