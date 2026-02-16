-- =====================================================
-- PHASE 3: DEMO DATA FOR TESTING
-- =====================================================
-- This adds demo customers for the "Ocean Blue Divers" dive center
-- Run this AFTER applying phase3_customers.sql migration
-- =====================================================

-- Get the dive center ID for Ocean Blue Divers
DO $$
DECLARE
    v_dive_center_id uuid;
    v_customer1_id uuid;
    v_customer2_id uuid;
    v_customer3_id uuid;
    v_customer4_id uuid;
    v_customer5_id uuid;
BEGIN
    -- Get Ocean Blue Divers dive center ID
    SELECT id INTO v_dive_center_id 
    FROM dive_centers 
    WHERE name = 'Ocean Blue Divers' 
    LIMIT 1;

    IF v_dive_center_id IS NULL THEN
        RAISE EXCEPTION 'Ocean Blue Divers dive center not found. Please create it first.';
    END IF;

    -- Customer 1: John Smith (Medical Pending)
    INSERT INTO customers (
        dive_center_id, first_name, last_name, date_of_birth, gender, nationality,
        email, phone, address, city, country,
        emergency_contact_name, emergency_contact_phone, emergency_contact_relationship,
        notes
    ) VALUES (
        v_dive_center_id, 'John', 'Smith', '1985-03-15', 'male', 'American',
        'john.smith@email.com', '+1-555-0101', '123 Ocean Drive', 'Miami', 'USA',
        'Jane Smith', '+1-555-0102', 'Spouse',
        'Advanced Open Water certified. Prefers morning dives.'
    ) RETURNING id INTO v_customer1_id;

    INSERT INTO customer_flags (customer_id, dive_center_id, medical_pending, cert_missing, needs_refresher)
    VALUES (v_customer1_id, v_dive_center_id, TRUE, FALSE, FALSE);

    -- Customer 2: Sarah Johnson (Cert Missing)
    INSERT INTO customers (
        dive_center_id, first_name, last_name, date_of_birth, gender, nationality,
        email, phone, address, city, country,
        emergency_contact_name, emergency_contact_phone, emergency_contact_relationship,
        notes
    ) VALUES (
        v_dive_center_id, 'Sarah', 'Johnson', '1992-07-22', 'female', 'Canadian',
        'sarah.j@email.com', '+1-555-0201', '456 Beach Road', 'Vancouver', 'Canada',
        'Mike Johnson', '+1-555-0202', 'Brother',
        'Open Water certified. Interested in wreck diving.'
    ) RETURNING id INTO v_customer2_id;

    INSERT INTO customer_flags (customer_id, dive_center_id, medical_pending, cert_missing, needs_refresher)
    VALUES (v_customer2_id, v_dive_center_id, FALSE, TRUE, FALSE);

    -- Customer 3: Michael Chen (Needs Refresher)
    INSERT INTO customers (
        dive_center_id, first_name, last_name, date_of_birth, gender, nationality,
        email, phone, address, city, country,
        emergency_contact_name, emergency_contact_phone, emergency_contact_relationship,
        notes
    ) VALUES (
        v_dive_center_id, 'Michael', 'Chen', '1988-11-08', 'male', 'Singaporean',
        'michael.chen@email.com', '+65-9123-4567', '789 Marina Bay', 'Singapore', 'Singapore',
        'Lisa Chen', '+65-9123-4568', 'Spouse',
        'Rescue Diver certified. Last dive was 2 years ago.'
    ) RETURNING id INTO v_customer3_id;

    INSERT INTO customer_flags (customer_id, dive_center_id, medical_pending, cert_missing, needs_refresher)
    VALUES (v_customer3_id, v_dive_center_id, FALSE, FALSE, TRUE);

    -- Customer 4: Emma Wilson (All Clear)
    INSERT INTO customers (
        dive_center_id, first_name, last_name, date_of_birth, gender, nationality,
        email, phone, address, city, country,
        emergency_contact_name, emergency_contact_phone, emergency_contact_relationship,
        notes
    ) VALUES (
        v_dive_center_id, 'Emma', 'Wilson', '1995-05-30', 'female', 'British',
        'emma.wilson@email.com', '+44-7700-900123', '321 Coastal Lane', 'Brighton', 'UK',
        'Tom Wilson', '+44-7700-900124', 'Father',
        'Divemaster certified. Very experienced diver.'
    ) RETURNING id INTO v_customer4_id;

    INSERT INTO customer_flags (customer_id, dive_center_id, medical_pending, cert_missing, needs_refresher)
    VALUES (v_customer4_id, v_dive_center_id, FALSE, FALSE, FALSE);

    -- Customer 5: Carlos Rodriguez (Medical + Cert)
    INSERT INTO customers (
        dive_center_id, first_name, last_name, date_of_birth, gender, nationality,
        email, phone, address, city, country,
        emergency_contact_name, emergency_contact_phone, emergency_contact_relationship,
        notes
    ) VALUES (
        v_dive_center_id, 'Carlos', 'Rodriguez', '1990-09-12', 'male', 'Spanish',
        'carlos.r@email.com', '+34-612-345-678', '555 Mediterranean Ave', 'Barcelona', 'Spain',
        'Maria Rodriguez', '+34-612-345-679', 'Sister',
        'New diver. Completed Open Water course last month.'
    ) RETURNING id INTO v_customer5_id;

    INSERT INTO customer_flags (customer_id, dive_center_id, medical_pending, cert_missing, needs_refresher)
    VALUES (v_customer5_id, v_dive_center_id, TRUE, TRUE, FALSE);

    RAISE NOTICE 'Successfully created 5 demo customers for Ocean Blue Divers!';
    RAISE NOTICE 'Customer IDs: %, %, %, %, %', v_customer1_id, v_customer2_id, v_customer3_id, v_customer4_id, v_customer5_id;

END $$;

-- =====================================================
-- DEMO DATA SUMMARY
-- =====================================================
-- 5 customers created:
-- 1. John Smith - Medical Pending
-- 2. Sarah Johnson - Cert Missing
-- 3. Michael Chen - Needs Refresher
-- 4. Emma Wilson - All Clear
-- 5. Carlos Rodriguez - Medical + Cert
--
-- Test scenarios:
-- - Search by name: "Smith", "Chen", "Wilson"
-- - Search by email: "sarah", "michael"
-- - Filter by medical_pending: 2 results
-- - Filter by cert_missing: 2 results
-- - Filter by needs_refresher: 1 result
-- =====================================================
