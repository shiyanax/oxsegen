-- Rename table 'boats' to 'fleet'
ALTER TABLE boats RENAME TO fleet;

-- Add 'type' column to 'fleet'
ALTER TABLE fleet ADD COLUMN type text NOT NULL DEFAULT 'boat' CHECK (type IN ('boat', 'van', 'bus', 'car', 'truck', 'other'));

-- Rename columns in 'trip_templates'
ALTER TABLE trip_templates RENAME COLUMN default_boat_id TO default_vehicle_id;
ALTER TABLE trip_templates RENAME COLUMN requires_boat TO requires_transport;

-- Rename constraint in trip_templates if it exists (auto-generated name usually involves table and column names)
-- Dropping and recreating the foreign key constraint to be safe and clear
ALTER TABLE trip_templates DROP CONSTRAINT IF EXISTS trip_templates_default_boat_id_fkey;
ALTER TABLE trip_templates ADD CONSTRAINT trip_templates_default_vehicle_id_fkey FOREIGN KEY (default_vehicle_id) REFERENCES fleet(id) ON DELETE SET NULL;

-- Rename 'operation_defaults' column
ALTER TABLE operation_defaults RENAME COLUMN default_boat_capacity TO default_transport_capacity;

-- Update 'onboarding_state' column
ALTER TABLE onboarding_state RENAME COLUMN boats_done TO fleet_done;

-- Update indexes?
-- Postgres usually handles index renaming automatically when columns are renamed, but let's verify if we want to rename them for clarity.
-- Check if indexes exist before renaming or just leave them as is. They will work fine.
-- Let's rename the index on fleet just to be clean.
ALTER INDEX IF EXISTS idx_boats_dive_center_active RENAME TO idx_fleet_dive_center_active;
ALTER INDEX IF EXISTS idx_boats_dive_center_id RENAME TO idx_fleet_dive_center_id;

-- Update RLS policies?
-- Policies are attached to the table. Since we renamed the table, the policies might need attention if they hardcoded the table name in the policy name, but functionally they are attached to the OID.
-- However, it's good practice to drop and recreate policies to update their names.

DROP POLICY IF EXISTS "Users can view their dive center settings" ON fleet;
DROP POLICY IF EXISTS "Users can insert their dive center settings" ON fleet;
DROP POLICY IF EXISTS "Users can update their dive center settings" ON fleet;
DROP POLICY IF EXISTS "Users can delete their dive center settings" ON fleet;

-- Recreate policies for 'fleet'
CREATE POLICY "Users can view their fleet"
    ON fleet FOR SELECT
    USING (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

CREATE POLICY "Users can insert their fleet"
    ON fleet FOR INSERT
    WITH CHECK (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

CREATE POLICY "Users can update their fleet"
    ON fleet FOR UPDATE
    USING (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

CREATE POLICY "Users can delete their fleet"
    ON fleet FOR DELETE
    USING (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

-- Update Trigger for updated_at
DROP TRIGGER IF EXISTS update_boats_updated_at ON fleet;
CREATE TRIGGER update_fleet_updated_at BEFORE UPDATE ON fleet FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
