-- Phase 7: Trip Check-in & Manifest Control

-- 1. trip_checkins
CREATE TABLE IF NOT EXISTS trip_checkins (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    dive_center_id UUID NOT NULL REFERENCES dive_centers(id) ON DELETE CASCADE,
    trip_id UUID NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
    status TEXT NOT NULL CHECK (status IN ('open', 'ready', 'departed', 'closed')) DEFAULT 'open',
    opened_by UUID REFERENCES auth.users(id),
    opened_at TIMESTAMPTZ DEFAULT NOW(),
    closed_at TIMESTAMPTZ,
    locked_by UUID REFERENCES auth.users(id),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(trip_id)
);

-- 2. trip_checkin_customers
CREATE TABLE IF NOT EXISTS trip_checkin_customers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    dive_center_id UUID NOT NULL REFERENCES dive_centers(id) ON DELETE CASCADE,
    trip_id UUID NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
    customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    waiver_signed BOOLEAN DEFAULT FALSE,
    medical_cleared BOOLEAN DEFAULT FALSE,
    cert_verified BOOLEAN DEFAULT FALSE,
    payment_verified BOOLEAN DEFAULT FALSE,
    gear_assigned BOOLEAN DEFAULT FALSE,
    tank_assigned BOOLEAN DEFAULT FALSE,
    checked_in BOOLEAN DEFAULT FALSE,
    blocked BOOLEAN DEFAULT FALSE,
    block_reason TEXT,
    block_severity TEXT CHECK (block_severity IN ('hard', 'soft')),
    buddy_customer_id UUID REFERENCES customers(id) ON DELETE SET NULL,
    checkin_notes TEXT,
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(trip_id, customer_id)
);

-- 3. trip_checkin_resources
CREATE TABLE IF NOT EXISTS trip_checkin_resources (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    dive_center_id UUID NOT NULL REFERENCES dive_centers(id) ON DELETE CASCADE,
    trip_id UUID NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
    customer_id UUID REFERENCES customers(id) ON DELETE SET NULL,
    resource_type TEXT CHECK (resource_type IN ('tank', 'rental_kit', 'computer', 'camera', 'other')),
    resource_ref_id UUID,
    label TEXT,
    assigned_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS Policies

-- Helper for RLS
CREATE OR REPLACE FUNCTION has_role_on_dive_center(dc_id UUID) 
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM dive_center_members 
        WHERE dive_center_id = dc_id AND user_id = auth.uid()
    ) OR EXISTS (
        SELECT 1 FROM dive_centers 
        WHERE id = dc_id AND owner_user_id = auth.uid()
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- trip_checkins
ALTER TABLE trip_checkins ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view trip_checkins from own dive center" ON trip_checkins;
CREATE POLICY "Users can view trip_checkins from own dive center"
    ON trip_checkins FOR SELECT
    USING (has_role_on_dive_center(dive_center_id));

DROP POLICY IF EXISTS "Users can insert trip_checkins for own dive center" ON trip_checkins;
CREATE POLICY "Users can insert trip_checkins for own dive center"
    ON trip_checkins FOR INSERT
    WITH CHECK (has_role_on_dive_center(dive_center_id));

DROP POLICY IF EXISTS "Owner access to trip_checkins" ON trip_checkins;
-- Consolidated into the above policies

DROP POLICY IF EXISTS "Users can update trip_checkins for own dive center" ON trip_checkins;
CREATE POLICY "Users can update trip_checkins for own dive center"
    ON trip_checkins FOR UPDATE
    USING (has_role_on_dive_center(dive_center_id));

-- trip_checkin_customers
ALTER TABLE trip_checkin_customers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view trip_checkin_customers from own dive center" ON trip_checkin_customers;
CREATE POLICY "Users can view trip_checkin_customers from own dive center"
    ON trip_checkin_customers FOR SELECT
    USING (dive_center_id = get_my_dive_center_id());

DROP POLICY IF EXISTS "Users can insert trip_checkin_customers for own dive center" ON trip_checkin_customers;
CREATE POLICY "Users can insert trip_checkin_customers for own dive center"
    ON trip_checkin_customers FOR INSERT
    WITH CHECK (dive_center_id = get_my_dive_center_id());

DROP POLICY IF EXISTS "Users can update trip_checkin_customers for own dive center" ON trip_checkin_customers;
CREATE POLICY "Users can update trip_checkin_customers for own dive center"
    ON trip_checkin_customers FOR UPDATE
    USING (dive_center_id = get_my_dive_center_id());

DROP POLICY IF EXISTS "Users can delete trip_checkin_customers for own dive center" ON trip_checkin_customers;
CREATE POLICY "Users can delete trip_checkin_customers for own dive center"
    ON trip_checkin_customers FOR DELETE
    USING (dive_center_id = get_my_dive_center_id());

-- trip_checkin_resources
ALTER TABLE trip_checkin_resources ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view trip_checkin_resources from own dive center" ON trip_checkin_resources;
CREATE POLICY "Users can view trip_checkin_resources from own dive center"
    ON trip_checkin_resources FOR SELECT
    USING (dive_center_id = get_my_dive_center_id());

DROP POLICY IF EXISTS "Users can insert trip_checkin_resources for own dive center" ON trip_checkin_resources;
CREATE POLICY "Users can insert trip_checkin_resources for own dive center"
    ON trip_checkin_resources FOR INSERT
    WITH CHECK (dive_center_id = get_my_dive_center_id());

DROP POLICY IF EXISTS "Users can update trip_checkin_resources for own dive center" ON trip_checkin_resources;
CREATE POLICY "Users can update trip_checkin_resources for own dive center"
    ON trip_checkin_resources FOR UPDATE
    USING (dive_center_id = get_my_dive_center_id());

DROP POLICY IF EXISTS "Users can delete trip_checkin_resources for own dive center" ON trip_checkin_resources;
CREATE POLICY "Users can delete trip_checkin_resources for own dive center"
    ON trip_checkin_resources FOR DELETE
    USING (dive_center_id = get_my_dive_center_id());
