-- ============================================================
-- DEMO DATA SEED FOR TRIP CHECK-IN
-- ============================================================
-- This script creates 5 demo passengers for testing the check-in UI
-- Trip ID: 03c1e632-cf72-4920-8dd3-773b11203c71 (House Reef Orientation)
-- 
-- Demo Passengers:
-- 1. Dana Deep - Fully ready, checked in, buddied with Emma
-- 2. Mark Shark - Checked in but missing medical clearance
-- 3. Sarah Snorkel - New customer, unpaid, not checked in
-- 4. Mike Macro - Soft-blocked due to outstanding balance
-- 5. Emma Eel - Fully ready, checked in, buddied with Dana
-- ============================================================

-- Add missing columns if they don't exist yet (idempotent)
DO $$
BEGIN
    BEGIN
        ALTER TABLE trip_checkin_customers ADD COLUMN blocked BOOLEAN DEFAULT FALSE;
    EXCEPTION WHEN duplicate_column THEN NULL; END;
    
    BEGIN
        ALTER TABLE trip_checkin_customers ADD COLUMN block_reason TEXT;
    EXCEPTION WHEN duplicate_column THEN NULL; END;

    BEGIN
        ALTER TABLE trip_checkin_customers ADD COLUMN block_severity TEXT CHECK (block_severity IN ('hard', 'soft'));
    EXCEPTION WHEN duplicate_column THEN NULL; END;
END $$;

-- Insert Demo Data
DO $$
DECLARE
    v_trip_id UUID := '03c1e632-cf72-4920-8dd3-773b11203c71';
    v_dive_center_id UUID;
    v_cust_dana UUID;
    v_cust_mark UUID;
    v_cust_sarah UUID;
    v_cust_mike UUID;
    v_cust_emma UUID;
BEGIN
    -- Get dive center from trip
    SELECT dive_center_id INTO v_dive_center_id FROM trips WHERE id = v_trip_id;

    IF v_dive_center_id IS NULL THEN
        RAISE NOTICE 'Trip not found, skipping demo data insertion';
        RETURN;
    END IF;

    -- Ensure checkin exists
    INSERT INTO trip_checkins (trip_id, dive_center_id, status)
    VALUES (v_trip_id, v_dive_center_id, 'open')
    ON CONFLICT (trip_id) DO NOTHING;

    -- 1. Dana Deep (Fully Ready, Checked In)
    SELECT id INTO v_cust_dana FROM customers WHERE email = 'dana@example.com' AND dive_center_id = v_dive_center_id;
    IF v_cust_dana IS NULL THEN
        INSERT INTO customers (dive_center_id, first_name, last_name, email, phone)
        VALUES (v_dive_center_id, 'Dana', 'Deep', 'dana@example.com', '+1234567890')
        RETURNING id INTO v_cust_dana;
    END IF;

    INSERT INTO trip_checkin_customers (trip_id, dive_center_id, customer_id, waiver_signed, medical_cleared, cert_verified, payment_verified, checked_in)
    VALUES (v_trip_id, v_dive_center_id, v_cust_dana, TRUE, TRUE, TRUE, TRUE, TRUE)
    ON CONFLICT (trip_id, customer_id) DO UPDATE SET checked_in = TRUE;

    -- 2. Mark Shark (Checked In, Missing Medical)
    SELECT id INTO v_cust_mark FROM customers WHERE email = 'mark@example.com' AND dive_center_id = v_dive_center_id;
    IF v_cust_mark IS NULL THEN
        INSERT INTO customers (dive_center_id, first_name, last_name, email, phone)
        VALUES (v_dive_center_id, 'Mark', 'Shark', 'mark@example.com', '+1987654321')
        RETURNING id INTO v_cust_mark;
    END IF;

    INSERT INTO trip_checkin_customers (trip_id, dive_center_id, customer_id, waiver_signed, medical_cleared, cert_verified, payment_verified, checked_in)
    VALUES (v_trip_id, v_dive_center_id, v_cust_mark, TRUE, FALSE, TRUE, TRUE, TRUE)
    ON CONFLICT (trip_id, customer_id) DO NOTHING;

    -- 3. Sarah Snorkel (New Customer, Unpaid, Not Checked In)
    SELECT id INTO v_cust_sarah FROM customers WHERE email = 'sarah@example.com' AND dive_center_id = v_dive_center_id;
    IF v_cust_sarah IS NULL THEN
        INSERT INTO customers (dive_center_id, first_name, last_name, email, phone)
        VALUES (v_dive_center_id, 'Sarah', 'Snorkel', 'sarah@example.com', '+1122334455')
        RETURNING id INTO v_cust_sarah;
    END IF;

    INSERT INTO trip_checkin_customers (trip_id, dive_center_id, customer_id, waiver_signed, medical_cleared, cert_verified, payment_verified, checked_in)
    VALUES (v_trip_id, v_dive_center_id, v_cust_sarah, FALSE, TRUE, FALSE, FALSE, FALSE)
    ON CONFLICT (trip_id, customer_id) DO NOTHING;

    -- 4. Mike Macro (Soft-Blocked, Outstanding Balance)
    SELECT id INTO v_cust_mike FROM customers WHERE email = 'mike@example.com' AND dive_center_id = v_dive_center_id;
    IF v_cust_mike IS NULL THEN
        INSERT INTO customers (dive_center_id, first_name, last_name, email, phone)
        VALUES (v_dive_center_id, 'Mike', 'Macro', 'mike@example.com', '+5566778899')
        RETURNING id INTO v_cust_mike;
    END IF;

    INSERT INTO trip_checkin_customers (trip_id, dive_center_id, customer_id, blocked, block_reason, block_severity, checked_in)
    VALUES (v_trip_id, v_dive_center_id, v_cust_mike, TRUE, 'Outstanding balance from last trip', 'soft', FALSE)
    ON CONFLICT (trip_id, customer_id) DO UPDATE SET blocked = TRUE, block_reason = 'Outstanding balance from last trip', block_severity = 'soft';

    -- 5. Emma Eel (Fully Ready, Buddied with Dana)
    SELECT id INTO v_cust_emma FROM customers WHERE email = 'emma@example.com' AND dive_center_id = v_dive_center_id;
    IF v_cust_emma IS NULL THEN
        INSERT INTO customers (dive_center_id, first_name, last_name, email, phone)
        VALUES (v_dive_center_id, 'Emma', 'Eel', 'emma@example.com', '+9988776655')
        RETURNING id INTO v_cust_emma;
    END IF;

    INSERT INTO trip_checkin_customers (trip_id, dive_center_id, customer_id, waiver_signed, medical_cleared, cert_verified, payment_verified, checked_in, buddy_customer_id)
    VALUES (v_trip_id, v_dive_center_id, v_cust_emma, TRUE, TRUE, TRUE, TRUE, TRUE, v_cust_dana)
    ON CONFLICT (trip_id, customer_id) DO UPDATE SET buddy_customer_id = v_cust_dana, checked_in = TRUE;

    -- Update Dana's buddy reference
    UPDATE trip_checkin_customers 
    SET buddy_customer_id = v_cust_emma 
    WHERE trip_id = v_trip_id AND customer_id = v_cust_dana;

    RAISE NOTICE 'Demo data inserted successfully for trip %', v_trip_id;
END $$;
