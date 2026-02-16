-- Insert a demo session for tomorrow
DO $$
DECLARE
    v_center_id uuid;
    v_boat_id uuid;
    v_template_id uuid;
    v_customer_id uuid;
    v_booking_id uuid;
BEGIN
    -- Get any active dive center
    SELECT id INTO v_center_id FROM dive_centers LIMIT 1;
    IF v_center_id IS NULL THEN RETURN; END IF;

    -- Get a boat
    SELECT id INTO v_boat_id FROM boats WHERE dive_center_id = v_center_id LIMIT 1;
    
    -- Get a template
    SELECT id INTO v_template_id FROM trip_templates WHERE dive_center_id = v_center_id LIMIT 1;

    -- Create a session
    INSERT INTO scheduled_sessions (
        dive_center_id, session_type, title, starts_at, ends_at, capacity_total, boat_id, trip_template_id, status
    ) VALUES (
        v_center_id, 'dive_trip', 'Morning 2-Tank Dive', 
        CURRENT_DATE + INTERVAL '1 day 9 hours', 
        CURRENT_DATE + INTERVAL '1 day 13 hours', 
        20, v_boat_id, v_template_id, 'scheduled'
    );

    -- Create a customer if none exists
    SELECT id INTO v_customer_id FROM customers WHERE dive_center_id = v_center_id LIMIT 1;
    IF v_customer_id IS NULL THEN
        INSERT INTO customers (dive_center_id, full_name, email)
        VALUES (v_center_id, 'John Doe', 'john@example.com')
        RETURNING id INTO v_customer_id;
    END IF;

    -- Create a booking
    INSERT INTO bookings (
        dive_center_id, customer_id, booking_no, status, total, subtotal, balance_due
    ) VALUES (
        v_center_id, v_customer_id, 'BK-DEMO-001', 'confirmed', 150.00, 150.00, 150.00
    ) RETURNING id INTO v_booking_id;

    -- Add item to booking
    INSERT INTO booking_items (
        dive_center_id, booking_id, item_type, title, qty, unit_price, line_total
    ) VALUES (
        v_center_id, v_booking_id, 'dive', '2-Tank Boat Dive', 1, 150.00, 150.00
    );

END $$;
