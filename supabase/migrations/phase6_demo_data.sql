-- Phase 6 Demo Data (Updated v7)
-- Populates demo data for ALL dive centers.
-- Fixes:
-- 1. 'fleet' table uses 'active' boolean.
-- 2. 'fleet.type' must be 'boat' (check constraint).
-- 3. 'dive_sites' has no 'type' column. Used 'notes' instead.
-- 4. 'customers' has no 'status' column.
-- 5. 'customers.full_name' is generated. Must insert 'first_name' and 'last_name'.
-- 6. 'customers' has no unique text on email+dive_center_id. Switched to check-first logic.
-- 7. Fixed INSERT column count mismatch for trip_roster_customers (Trip 2).

DO $$
DECLARE
    r_center RECORD;
    v_boat_id_1 uuid;
    v_boat_id_2 uuid;
    v_site_id_1 uuid;
    v_site_id_2 uuid;
    v_site_id_3 uuid;
    v_cust_id_1 uuid;
    v_cust_id_2 uuid;
    v_cust_id_3 uuid;
    v_cust_id_4 uuid;
    v_staff_id uuid;
    v_trip_1 uuid;
    v_trip_2 uuid;
    v_trip_3 uuid;
    v_email_charlie text;
    v_email_dana text;
BEGIN
    FOR r_center IN SELECT id, name FROM dive_centers LOOP
        RAISE NOTICE 'Generating data for %', r_center.name;

        -- 1. Ensure Fleet / Boats
        -- Check constraint allows: 'boat', 'van', 'bus', 'car', 'truck', 'other'
        
        SELECT id INTO v_boat_id_1 FROM fleet WHERE dive_center_id = r_center.id AND name LIKE 'Blue Horizon%' LIMIT 1;
        IF v_boat_id_1 IS NULL THEN
            INSERT INTO fleet (dive_center_id, name, type, capacity, active)
            VALUES (r_center.id, 'Blue Horizon (Dhoni)', 'boat', 18, true)
            RETURNING id INTO v_boat_id_1;
        END IF;

        SELECT id INTO v_boat_id_2 FROM fleet WHERE dive_center_id = r_center.id AND name LIKE 'Sea Rocket%' LIMIT 1;
        IF v_boat_id_2 IS NULL THEN
            INSERT INTO fleet (dive_center_id, name, type, capacity, active)
            VALUES (r_center.id, 'Sea Rocket (Speedboat)', 'boat', 8, true)
            RETURNING id INTO v_boat_id_2;
        END IF;

        -- 2. Ensure Dive Sites
        SELECT id INTO v_site_id_1 FROM dive_sites WHERE dive_center_id = r_center.id LIMIT 1;
        IF v_site_id_1 IS NULL THEN
            INSERT INTO dive_sites (dive_center_id, name, difficulty, notes) 
            VALUES (r_center.id, 'Manta Point', 'intermediate', 'Drift Dive') 
            RETURNING id INTO v_site_id_1;
        END IF;
        
        SELECT id INTO v_site_id_2 FROM dive_sites WHERE dive_center_id = r_center.id AND id != v_site_id_1 LIMIT 1;
        IF v_site_id_2 IS NULL THEN
            INSERT INTO dive_sites (dive_center_id, name, difficulty, notes)
            VALUES (r_center.id, 'Shark Reef', 'advanced', 'Channel Crossing') 
            RETURNING id INTO v_site_id_2;
        END IF;

        SELECT id INTO v_site_id_3 FROM dive_sites WHERE dive_center_id = r_center.id AND id NOT IN (v_site_id_1, v_site_id_2) LIMIT 1;
        IF v_site_id_3 IS NULL THEN
            INSERT INTO dive_sites (dive_center_id, name, difficulty, notes) 
            VALUES (r_center.id, 'Coral Garden', 'beginner', 'House Reef') 
            RETURNING id INTO v_site_id_3;
        END IF;

        -- 3. Ensure Customers
        -- Alice Diver
        SELECT id INTO v_cust_id_1 FROM customers WHERE dive_center_id = r_center.id AND email = 'alice@example.com' LIMIT 1;
        IF v_cust_id_1 IS NULL THEN
             INSERT INTO customers (dive_center_id, first_name, last_name, email) 
             VALUES (r_center.id, 'Alice', 'Diver', 'alice@example.com') 
             RETURNING id INTO v_cust_id_1;
        END IF;

        -- Bob Snorkeler
        SELECT id INTO v_cust_id_2 FROM customers WHERE dive_center_id = r_center.id AND email = 'bob@example.com' LIMIT 1;
        IF v_cust_id_2 IS NULL THEN
             INSERT INTO customers (dive_center_id, first_name, last_name, email) 
             VALUES (r_center.id, 'Bob', 'Snorkeler', 'bob@example.com') 
             RETURNING id INTO v_cust_id_2;
        END IF;
        
        -- Charlie Guest
        v_email_charlie := 'charlie_' || r_center.id || '@example.com';
        SELECT id INTO v_cust_id_3 FROM customers WHERE dive_center_id = r_center.id AND email = v_email_charlie LIMIT 1;
        IF v_cust_id_3 IS NULL THEN
            INSERT INTO customers (dive_center_id, first_name, last_name, email, emergency_contact_name, emergency_contact_phone)
            VALUES (r_center.id, 'Charlie', 'Guest', v_email_charlie, 'Mom', '+123456789')
            RETURNING id INTO v_cust_id_3;
        END IF;

        -- Dana Deep
        v_email_dana := 'dana_' || r_center.id || '@example.com';
        SELECT id INTO v_cust_id_4 FROM customers WHERE dive_center_id = r_center.id AND email = v_email_dana LIMIT 1;
        IF v_cust_id_4 IS NULL THEN
            INSERT INTO customers (dive_center_id, first_name, last_name, email, emergency_contact_name, emergency_contact_phone)
            VALUES (r_center.id, 'Dana', 'Deep', v_email_dana, 'Hubby', '+987654321')
            RETURNING id INTO v_cust_id_4;
        END IF;

        -- 4. Get Staff (Owner)
        SELECT user_id INTO v_staff_id FROM dive_center_members WHERE dive_center_id = r_center.id LIMIT 1;


        -- =============================================
        -- CREATE TRIPS
        -- =============================================

        -- Trip 1: Tomorrow Morning 2-Tank (Planned)
        SELECT id INTO v_trip_1 FROM trips 
        WHERE dive_center_id = r_center.id AND title = 'Morning 2-Tank Adventure' AND starts_at::date = (CURRENT_DATE + 1);

        IF v_trip_1 IS NULL THEN
            INSERT INTO trips (
                dive_center_id, trip_type, title, starts_at, ends_at, fleet_mode, boat_id, capacity_total, capacity_reserved, meeting_point, status
            ) VALUES (
                r_center.id, 
                'boat_dive', 
                'Morning 2-Tank Adventure', 
                (CURRENT_DATE + INTERVAL '1 day' + INTERVAL '08:30:00'),
                (CURRENT_DATE + INTERVAL '1 day' + INTERVAL '12:30:00'),
                'boat', 
                v_boat_id_1, 
                18, 
                0, 
                'Main Jetty', 
                'planned'
            ) RETURNING id INTO v_trip_1;

            INSERT INTO trip_dive_sites (dive_center_id, trip_id, dive_site_id, order_no) VALUES (r_center.id, v_trip_1, v_site_id_1, 1);
            INSERT INTO trip_dive_sites (dive_center_id, trip_id, dive_site_id, order_no) VALUES (r_center.id, v_trip_1, v_site_id_2, 2);

            INSERT INTO trip_roster_customers (dive_center_id, trip_id, customer_id, seat_qty, status, special_notes)
            VALUES (r_center.id, v_trip_1, v_cust_id_1, 1, 'booked', 'Vegetarian lunch');
            
            INSERT INTO trip_roster_customers (dive_center_id, trip_id, customer_id, seat_qty, status, special_notes)
            VALUES (r_center.id, v_trip_1, v_cust_id_3, 1, 'booked', 'NITROX needed');

            UPDATE trips SET capacity_reserved = 2 WHERE id = v_trip_1;

            IF v_staff_id IS NOT NULL THEN
                INSERT INTO trip_roster_staff (dive_center_id, trip_id, staff_user_id, role, notes)
                VALUES (r_center.id, v_trip_1, v_staff_id, 'instructor', 'Lead Guide');
            END IF;
        END IF;


        -- Trip 2: Tomorrow Afternoon Snorkel (Ready)
        SELECT id INTO v_trip_2 FROM trips 
        WHERE dive_center_id = r_center.id AND title = 'Sunset Snorkel Safari' AND starts_at::date = (CURRENT_DATE + 1);

        IF v_trip_2 IS NULL THEN
            INSERT INTO trips (
                dive_center_id, trip_type, title, starts_at, ends_at, fleet_mode, boat_id, capacity_total, capacity_reserved, meeting_point, status
            ) VALUES (
                r_center.id, 
                'snorkeling', 
                'Sunset Snorkel Safari', 
                (CURRENT_DATE + INTERVAL '1 day' + INTERVAL '16:00:00'),
                (CURRENT_DATE + INTERVAL '1 day' + INTERVAL '18:30:00'),
                'boat', 
                v_boat_id_2, 
                8, 
                0, 
                'Beach Bar', 
                'ready'
            ) RETURNING id INTO v_trip_2;

            INSERT INTO trip_dive_sites (dive_center_id, trip_id, dive_site_id, order_no) VALUES (r_center.id, v_trip_2, v_site_id_3, 1);

            INSERT INTO trip_roster_customers (dive_center_id, trip_id, customer_id, seat_qty, status)
            VALUES (r_center.id, v_trip_2, v_cust_id_2, 2, 'booked');

            UPDATE trips SET capacity_reserved = 2 WHERE id = v_trip_2;
        END IF;


        -- Trip 3: Today Shore Dive (Completed)
        SELECT id INTO v_trip_3 FROM trips 
        WHERE dive_center_id = r_center.id AND title = 'House Reef Orientation' AND starts_at::date = CURRENT_DATE;

        IF v_trip_3 IS NULL THEN
            INSERT INTO trips (
                dive_center_id, trip_type, title, starts_at, ends_at, fleet_mode, boat_id, capacity_total, capacity_reserved, meeting_point, status
            ) VALUES (
                r_center.id, 
                'shore_dive', 
                'House Reef Orientation', 
                (CURRENT_DATE + INTERVAL '09:00:00'),
                (CURRENT_DATE + INTERVAL '11:00:00'),
                'none', 
                NULL, 
                100, 
                0, 
                'Dive Center', 
                'completed'
            ) RETURNING id INTO v_trip_3;

            INSERT INTO trip_dive_sites (dive_center_id, trip_id, dive_site_id, order_no) VALUES (r_center.id, v_trip_3, v_site_id_3, 1);

            INSERT INTO trip_roster_customers (dive_center_id, trip_id, customer_id, seat_qty, status)
            VALUES (r_center.id, v_trip_3, v_cust_id_4, 1, 'checked_in');

            UPDATE trips SET capacity_reserved = 1 WHERE id = v_trip_3;

            -- Manifest
            INSERT INTO trip_manifests (dive_center_id, trip_id, manifest_version, snapshot)
            VALUES (
                r_center.id, 
                v_trip_3, 
                1, 
                jsonb_build_object(
                    'title', 'House Reef Orientation',
                    'starts_at', (CURRENT_DATE + INTERVAL '09:00:00'),
                    'trip_type', 'shore_dive',
                    'roster_customers', jsonb_build_array(
                        jsonb_build_object('id', gen_random_uuid(), 'customer', jsonb_build_object('full_name', 'Dana Deep'))
                    )
                )
            );
        END IF;

    END LOOP;
END $$;
