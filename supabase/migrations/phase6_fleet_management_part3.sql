-- Add fleet_mode, staff_count_expected, staff_notes to scheduled_sessions
ALTER TABLE scheduled_sessions 
ADD COLUMN fleet_mode text NOT NULL DEFAULT 'none' CHECK (fleet_mode IN ('vehicle', 'none')),
ADD COLUMN staff_count_expected int NOT NULL DEFAULT 0,
ADD COLUMN staff_notes text;

-- Update existing records to have fleet_mode = 'vehicle' if they have a vehicle assigned
UPDATE scheduled_sessions 
SET fleet_mode = 'vehicle' 
WHERE vehicle_id IS NOT NULL;

-- Now add the constraint ensuring consistency between fleet_mode and vehicle_id
ALTER TABLE scheduled_sessions
ADD CONSTRAINT chk_session_fleet_mode 
CHECK (
    (fleet_mode = 'vehicle' AND vehicle_id IS NOT NULL) OR 
    (fleet_mode = 'none' AND vehicle_id IS NULL)
);
