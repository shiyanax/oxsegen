-- Rename 'boat_id' to 'vehicle_id' in 'scheduled_sessions'
ALTER TABLE scheduled_sessions RENAME COLUMN boat_id TO vehicle_id;

-- Constraint renaming (optional but good for consistency)
ALTER TABLE scheduled_sessions DROP CONSTRAINT IF EXISTS scheduled_sessions_boat_id_fkey;
ALTER TABLE scheduled_sessions ADD CONSTRAINT scheduled_sessions_vehicle_id_fkey FOREIGN KEY (vehicle_id) REFERENCES fleet(id) ON DELETE SET NULL;
