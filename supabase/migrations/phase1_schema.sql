-- ===========================================
-- OXSEGEN PHASE 1: Multi-Tenant Foundation
-- Includes:
-- - Platform Admins
-- - Dive Centers & Members
-- - Subscriptions (Placeholder)
-- - Audit Logs
-- - RLS Policies
-- - Helper Functions
-- - Storage Policies (bucket: dive-center-docs)
-- ===========================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. TABLES

-- A) Platform Admins
CREATE TABLE IF NOT EXISTS platform_admins (
    user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    role TEXT DEFAULT 'super_admin'
);

-- B) Dive Centers
CREATE TABLE IF NOT EXISTS dive_centers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    email TEXT NULL,
    phone TEXT NULL,
    address TEXT NULL,
    status TEXT NOT NULL CHECK (status IN ('pending', 'approved', 'suspended', 'rejected')) DEFAULT 'pending',
    owner_user_id UUID NOT NULL REFERENCES auth.users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- C) Dive Center Members
CREATE TABLE IF NOT EXISTS dive_center_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    dive_center_id UUID NOT NULL REFERENCES dive_centers(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    role TEXT NOT NULL CHECK (role IN ('owner', 'manager', 'staff', 'front_desk', 'accountant', 'instructor', 'dm', 'captain', 'technician')),
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(dive_center_id, user_id)
);

-- D) Subscriptions (Placeholder)
CREATE TABLE IF NOT EXISTS subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    dive_center_id UUID NOT NULL REFERENCES dive_centers(id) ON DELETE CASCADE UNIQUE,
    plan TEXT NOT NULL DEFAULT 'starter',
    status TEXT NOT NULL CHECK (status IN ('trial', 'active', 'past_due', 'canceled', 'inactive')) DEFAULT 'trial',
    seats_limit INT NOT NULL DEFAULT 5,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- E) Audit Logs
CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    dive_center_id UUID NULL REFERENCES dive_centers(id) ON DELETE SET NULL,
    actor_user_id UUID NULL REFERENCES auth.users(id) ON DELETE SET NULL,
    action TEXT NOT NULL, 
    entity_type TEXT NOT NULL,
    entity_id UUID NULL,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. INDEXES
CREATE INDEX IF NOT EXISTS idx_dive_centers_status ON dive_centers(status);
CREATE INDEX IF NOT EXISTS idx_dive_center_members_user_id ON dive_center_members(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_dive_center_id_created_at ON audit_logs(dive_center_id, created_at DESC);

-- 4. RLS POLICIES & FUNCTIONS

-- Enable RLS
ALTER TABLE platform_admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE dive_centers ENABLE ROW LEVEL SECURITY;
ALTER TABLE dive_center_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Helper Functions
CREATE OR REPLACE FUNCTION is_platform_admin() 
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (SELECT 1 FROM platform_admins WHERE user_id = auth.uid());
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION get_my_dive_center_id() 
RETURNS UUID AS $$
DECLARE
  dc_id UUID;
BEGIN
  -- 1. Check membership
  SELECT dive_center_id INTO dc_id FROM dive_center_members WHERE user_id = auth.uid() LIMIT 1;
  IF dc_id IS NOT NULL THEN
    RETURN dc_id;
  END IF;

  -- 2. Check ownership
  SELECT id INTO dc_id FROM dive_centers WHERE owner_user_id = auth.uid() LIMIT 1;
  RETURN dc_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- A) platform_admins policies
CREATE POLICY "Platform admins can view themselves"
ON platform_admins FOR SELECT
USING (auth.uid() = user_id OR is_platform_admin());

-- B) dive_centers policies
CREATE POLICY "Platform admins can view all dive centers"
ON dive_centers FOR SELECT
USING (is_platform_admin());

CREATE POLICY "Members can view their own dive center"
ON dive_centers FOR SELECT
USING (id = get_my_dive_center_id());

CREATE POLICY "Owners can view their pending dive center"
ON dive_centers FOR SELECT
USING (owner_user_id = auth.uid());

CREATE POLICY "Authenticated users can create a dive center"
ON dive_centers FOR INSERT
WITH CHECK (auth.uid() = owner_user_id);

CREATE POLICY "Platform admins can update any dive center"
ON dive_centers FOR UPDATE
USING (is_platform_admin());

CREATE POLICY "Owners can update their pending dive center"
ON dive_centers FOR UPDATE
USING (owner_user_id = auth.uid() AND status = 'pending');

CREATE POLICY "Platform admins can delete dive centers"
ON dive_centers FOR DELETE
USING (is_platform_admin());

-- C) dive_center_members policies
CREATE POLICY "Platform admins can view all members"
ON dive_center_members FOR SELECT
USING (is_platform_admin());

CREATE POLICY "Members can view members in their center"
ON dive_center_members FOR SELECT
USING (dive_center_id = get_my_dive_center_id());

CREATE POLICY "Platform admins can create members"
ON dive_center_members FOR INSERT
WITH CHECK (is_platform_admin());

-- Allow initial owner creation (handled via RPC ideally, but allowed for direct insert during onboarding flow)
CREATE POLICY "Owners can add themselves during center creation"
ON dive_center_members FOR INSERT
WITH CHECK (user_id = auth.uid()); 

CREATE POLICY "Platform admins can update members"
ON dive_center_members FOR UPDATE
USING (is_platform_admin());

CREATE POLICY "Owners can update members in their center"
ON dive_center_members FOR UPDATE
USING (
    dive_center_id = get_my_dive_center_id() 
    AND (SELECT role FROM dive_center_members WHERE user_id = auth.uid() AND dive_center_id = dive_center_members.dive_center_id) = 'owner'
);

CREATE POLICY "Platform admins can delete members"
ON dive_center_members FOR DELETE
USING (is_platform_admin());

-- D) subscriptions policies
CREATE POLICY "Platform admins view all subscriptions"
ON subscriptions FOR SELECT
USING (is_platform_admin());

CREATE POLICY "Members view center subscription"
ON subscriptions FOR SELECT
USING (dive_center_id = get_my_dive_center_id());

CREATE POLICY "Platform admins manage subscriptions"
ON subscriptions FOR ALL
USING (is_platform_admin());

-- Also allow insert during creation via RPC (definer)

-- E) audit_logs policies
CREATE POLICY "Platform admins view all logs"
ON audit_logs FOR SELECT
USING (is_platform_admin());

CREATE POLICY "Members view center logs"
ON audit_logs FOR SELECT
USING (dive_center_id = get_my_dive_center_id());

CREATE POLICY "Users can insert logs for their center"
ON audit_logs FOR INSERT
WITH CHECK (
    dive_center_id = get_my_dive_center_id() 
    OR is_platform_admin() 
    OR (dive_center_id IS NOT NULL AND EXISTS (SELECT 1 FROM dive_centers WHERE id = dive_center_id AND owner_user_id = auth.uid()))
);

-- 5. RPC FUNCTION: Transactional Create Center
CREATE OR REPLACE FUNCTION create_dive_center_transaction(
    center_name TEXT,
    center_email TEXT,
    center_phone TEXT,
    center_address TEXT
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    new_center_id UUID;
    current_uid UUID;
BEGIN
    current_uid := auth.uid();
    
    -- 1. Create Dive Center
    INSERT INTO dive_centers (name, email, phone, address, owner_user_id, status)
    VALUES (center_name, center_email, center_phone, center_address, current_uid, 'pending')
    RETURNING id INTO new_center_id;

    -- 2. Create Owner Membership
    INSERT INTO dive_center_members (dive_center_id, user_id, role, active)
    VALUES (new_center_id, current_uid, 'owner', TRUE);

    -- 3. Create Subscription (Trial)
    INSERT INTO subscriptions (dive_center_id, plan, status, seats_limit)
    VALUES (new_center_id, 'starter', 'trial', 5);

    -- 4. Create Audit Log
    INSERT INTO audit_logs (dive_center_id, actor_user_id, action, entity_type, entity_id, metadata)
    VALUES (
        new_center_id, 
        current_uid, 
        'CENTER_CREATED', 
        'dive_center', 
        new_center_id, 
        jsonb_build_object('name', center_name)
    );

    RETURN new_center_id;
EXCEPTION WHEN OTHERS THEN
    RAISE;
END;
$$;

-- 6. STORAGE POLICIES (Run manually or via UI if SQL via HTTP not supported)
-- Create bucket 'dive-center-docs' and enable RLS via Supabase Dashboard first.
-- Here are the policies to apply:

-- Allow VIEW: Platform Admins + Members of the specific folder
-- (path convention: {dive_center_id}/filename)

-- Note: user_id() in storage policies refers to auth.uid()

-- POLICY: "Give access to admins and members"
-- ON storage.objects FOR SELECT
-- USING (
--   bucket_id = 'dive-center-docs' AND (
--     (SELECT is_platform_admin()) = true
--     OR
--     (storage.foldername(name))[1]::uuid IN (
--        SELECT dive_center_id FROM dive_center_members WHERE user_id = auth.uid()
--     )
--   )
-- );

-- POLICY: "Allow upload for owners pending or members approved"
-- ON storage.objects FOR INSERT
-- WITH CHECK (
--   bucket_id = 'dive-center-docs' AND (
--     (SELECT is_platform_admin()) = true
--     OR
--     (storage.foldername(name))[1]::uuid IN (
--        SELECT id FROM dive_centers WHERE owner_user_id = auth.uid()
--        UNION
--        SELECT dive_center_id FROM dive_center_members WHERE user_id = auth.uid()
--     )
--   )
-- );

-- ===========================================
-- END OF SQL
-- ===========================================
