-- Phase 7: Trip Check-in & Manifest Control (Final)

-- DROP OLD TABLES IF EXIST TO ENSURE CORRECT SCHEMA
DROP TABLE IF EXISTS trip_checkin_events CASCADE;
DROP TABLE IF EXISTS trip_checkin_assignments CASCADE;
DROP TABLE IF EXISTS trip_checkin_resources CASCADE; -- Old name
DROP TABLE IF EXISTS trip_checkin_customers CASCADE;
DROP TABLE IF EXISTS trip_checkins CASCADE;

-- 1. trip_checkins
CREATE TABLE trip_checkins (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    dive_center_id UUID NOT NULL REFERENCES dive_centers(id) ON DELETE CASCADE,
    trip_id UUID NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
    status TEXT NOT NULL CHECK (status IN ('open', 'ready', 'departed', 'closed')) DEFAULT 'open',
    opened_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    opened_at TIMESTAMPTZ DEFAULT NOW(),
    locked_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    locked_at TIMESTAMPTZ,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(trip_id)
);

CREATE INDEX idx_trip_checkins_dc_trip ON trip_checkins(dive_center_id, trip_id);

-- 2. trip_checkin_customers
CREATE TABLE trip_checkin_customers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    dive_center_id UUID NOT NULL REFERENCES dive_centers(id) ON DELETE CASCADE,
    trip_id UUID NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
    customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE RESTRICT,
    roster_customer_id UUID REFERENCES trip_roster_customers(id) ON DELETE SET NULL,

    -- Checklist
    waiver_signed BOOLEAN NOT NULL DEFAULT FALSE,
    medical_cleared BOOLEAN NOT NULL DEFAULT FALSE,
    cert_verified BOOLEAN NOT NULL DEFAULT FALSE,
    payment_verified BOOLEAN NOT NULL DEFAULT FALSE,
    gear_assigned BOOLEAN NOT NULL DEFAULT FALSE,
    tank_assigned BOOLEAN NOT NULL DEFAULT FALSE,

    -- Blocking
    blocked BOOLEAN NOT NULL DEFAULT FALSE,
    block_reason TEXT,
    block_severity TEXT CHECK (block_severity IN ('hard', 'soft')) DEFAULT 'hard',

    -- Buddy
    buddy_group TEXT,
    buddy_customer_id UUID REFERENCES customers(id) ON DELETE SET NULL,

    -- Status
    checked_in BOOLEAN NOT NULL DEFAULT FALSE,
    checked_in_at TIMESTAMPTZ,
    checked_in_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    notes TEXT,
    updated_at TIMESTAMPTZ DEFAULT NOW(),

    UNIQUE(trip_id, customer_id)
);

CREATE INDEX idx_checkin_cust_trip ON trip_checkin_customers(trip_id);
CREATE INDEX idx_checkin_cust_cust ON trip_checkin_customers(customer_id);
CREATE INDEX idx_checkin_cust_dc_trip ON trip_checkin_customers(dive_center_id, trip_id);

-- 3. trip_checkin_assignments
CREATE TABLE trip_checkin_assignments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    dive_center_id UUID NOT NULL REFERENCES dive_centers(id) ON DELETE CASCADE,
    trip_id UUID NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
    customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE RESTRICT,
    assignment_type TEXT NOT NULL CHECK (assignment_type IN ('tank', 'rental_kit', 'weights', 'computer', 'camera', 'other')),
    label TEXT NOT NULL,
    meta JSONB NOT NULL DEFAULT '{}'::jsonb,
    assigned_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_checkin_assign_trip_cust ON trip_checkin_assignments(trip_id, customer_id);
CREATE INDEX idx_checkin_assign_trip_type ON trip_checkin_assignments(trip_id, assignment_type);

-- 4. trip_checkin_events (Audit)
CREATE TABLE trip_checkin_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    dive_center_id UUID NOT NULL REFERENCES dive_centers(id) ON DELETE CASCADE,
    trip_id UUID NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
    customer_id UUID REFERENCES customers(id) ON DELETE SET NULL,
    event_type TEXT NOT NULL, -- Flexible check constraints can be added if needed
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_checkin_events_trip_created ON trip_checkin_events(trip_id, created_at DESC);

-- RLS Policies

-- trip_checkins
ALTER TABLE trip_checkins ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view trip_checkins" ON trip_checkins
    FOR SELECT USING (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

CREATE POLICY "Users can insert trip_checkins" ON trip_checkins
    FOR INSERT WITH CHECK (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

CREATE POLICY "Users can update trip_checkins" ON trip_checkins
    FOR UPDATE USING (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

-- trip_checkin_customers
ALTER TABLE trip_checkin_customers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view trip_checkin_customers" ON trip_checkin_customers
    FOR SELECT USING (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

CREATE POLICY "Users can insert trip_checkin_customers" ON trip_checkin_customers
    FOR INSERT WITH CHECK (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

CREATE POLICY "Users can update trip_checkin_customers" ON trip_checkin_customers
    FOR UPDATE USING (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

CREATE POLICY "Users can delete trip_checkin_customers" ON trip_checkin_customers
    FOR DELETE USING (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

-- trip_checkin_assignments
ALTER TABLE trip_checkin_assignments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view trip_checkin_assignments" ON trip_checkin_assignments
    FOR SELECT USING (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

CREATE POLICY "Users can insert trip_checkin_assignments" ON trip_checkin_assignments
    FOR INSERT WITH CHECK (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

CREATE POLICY "Users can update trip_checkin_assignments" ON trip_checkin_assignments
    FOR UPDATE USING (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

CREATE POLICY "Users can delete trip_checkin_assignments" ON trip_checkin_assignments
    FOR DELETE USING (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

-- trip_checkin_events
ALTER TABLE trip_checkin_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view trip_checkin_events" ON trip_checkin_events
    FOR SELECT USING (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

CREATE POLICY "Users can insert trip_checkin_events" ON trip_checkin_events
    FOR INSERT WITH CHECK (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

-- Realtime
-- Attempt to add tables to publication. If specific publication doesn't exist, create it.
-- Usually 'supabase_realtime' exists.
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    CREATE PUBLICATION supabase_realtime;
  END IF;
END
$$;

ALTER PUBLICATION supabase_realtime ADD TABLE trip_checkin_customers, trip_checkin_assignments, trip_checkin_events;
