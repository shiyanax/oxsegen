-- Phase X: Operational Unification & Event System

-- 1) System Events (Global Log)
CREATE TABLE IF NOT EXISTS public.system_events (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    dive_center_id uuid NOT NULL REFERENCES public.dive_centers(id) ON DELETE CASCADE,
    entity_type text NOT NULL CHECK (entity_type IN ('customer','registration','booking','trip','invoice','gear','checkin','maintenance','payment')),
    entity_id uuid NOT NULL,
    event_type text NOT NULL, -- registration_submitted, booking_created, etc.
    metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
    created_by uuid NULL REFERENCES auth.users(id),
    created_at timestamptz DEFAULT now()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_system_events_dc_date ON public.system_events(dive_center_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_system_events_entity ON public.system_events(entity_type, entity_id);

-- RLS
ALTER TABLE public.system_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "dc_access_events" ON public.system_events;
CREATE POLICY "dc_access_events" ON public.system_events 
FOR ALL USING ((dive_center_id = get_my_dive_center_id()) OR is_platform_admin());

-- 2) Enhance Booking Items for Trip Linking
ALTER TABLE IF EXISTS public.booking_items 
ADD COLUMN IF NOT EXISTS assigned_trip_id uuid REFERENCES public.trips(id) ON DELETE SET NULL,
ADD COLUMN IF NOT EXISTS scheduled_date date;

-- 3) Ensure Bookings link to Registrations (Already exists but adding explicit index if missing)
CREATE INDEX IF NOT EXISTS idx_bookings_registration_id ON public.bookings(registration_id);

-- 4) Helper Function for Event Logging
CREATE OR REPLACE FUNCTION public.log_system_event(
    p_entity_type text,
    p_entity_id uuid,
    p_event_type text,
    p_metadata jsonb default '{}'::jsonb
) RETURNS uuid AS $$
DECLARE
    v_dc_id uuid;
    v_event_id uuid;
BEGIN
    v_dc_id := get_my_dive_center_id();
    
    INSERT INTO public.system_events (
        dive_center_id, entity_type, entity_id, event_type, metadata, created_by
    ) VALUES (
        v_dc_id, p_entity_type, p_entity_id, p_event_type, p_metadata, auth.uid()
    ) RETURNING id INTO v_event_id;
    
    RETURN v_event_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 5) Automatic Logging Triggers (Optional but Recommended for Consistency)
-- We will implement most via API for fine-grained control, but some basic ones here:

-- Booking Status Change Integration
CREATE OR REPLACE FUNCTION fn_log_booking_event()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        PERFORM log_system_event('booking', NEW.id, 'booking_created', jsonb_build_object('status', NEW.status, 'total', NEW.total));
    ELSIF TG_OP = 'UPDATE' THEN
        IF OLD.status != NEW.status THEN
            PERFORM log_system_event('booking', NEW.id, 'booking_updated', jsonb_build_object('from', OLD.status, 'to', NEW.status));
        END IF;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS tr_log_booking_event ON public.bookings;
CREATE TRIGGER tr_log_booking_event
AFTER INSERT OR UPDATE ON public.bookings
FOR EACH ROW EXECUTE FUNCTION fn_log_booking_event();

-- Registration Logging
CREATE OR REPLACE FUNCTION fn_log_registration_event()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        PERFORM log_system_event('registration', NEW.id, 'registration_submitted', jsonb_build_object('status', NEW.status, 'full_name', NEW.full_name));
    ELSIF TG_OP = 'UPDATE' THEN
        IF OLD.status != NEW.status THEN
            PERFORM log_system_event('registration', NEW.id, 'registration_status_changed', jsonb_build_object('from', OLD.status, 'to', NEW.status));
        END IF;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS tr_log_registration_event ON public.registrations;
CREATE TRIGGER tr_log_registration_event
AFTER INSERT OR UPDATE ON public.registrations
FOR EACH ROW EXECUTE FUNCTION fn_log_registration_event();
