-- =====================================================
-- PHASE 2: DIVE CENTER ONBOARDING & SETUP
-- =====================================================

-- 1) dive_center_settings
CREATE TABLE IF NOT EXISTS dive_center_settings (
    dive_center_id uuid PRIMARY KEY REFERENCES dive_centers(id) ON DELETE CASCADE,
    currency_code text NOT NULL DEFAULT 'USD',
    tax_mode text NOT NULL DEFAULT 'none' CHECK (tax_mode IN ('none', 'vat', 'gst', 'sales_tax')),
    tax_percent numeric(5,2) NOT NULL DEFAULT 0 CHECK (tax_percent >= 0 AND tax_percent <= 100),
    units_depth text NOT NULL DEFAULT 'm' CHECK (units_depth IN ('m', 'ft')),
    units_pressure text NOT NULL DEFAULT 'bar' CHECK (units_pressure IN ('bar', 'psi')),
    units_temperature text NOT NULL DEFAULT 'c' CHECK (units_temperature IN ('c', 'f')),
    timezone text NOT NULL DEFAULT 'Indian/Maldives',
    locale text NOT NULL DEFAULT 'en',
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- 2) dive_center_profile
CREATE TABLE IF NOT EXISTS dive_center_profile (
    dive_center_id uuid PRIMARY KEY REFERENCES dive_centers(id) ON DELETE CASCADE,
    legal_name text,
    display_name text,
    email text,
    phone text,
    website text,
    address text,
    island text,
    atoll text,
    country text DEFAULT 'Maldives',
    logo_path text,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- 3) booking_rules
CREATE TABLE IF NOT EXISTS booking_rules (
    dive_center_id uuid PRIMARY KEY REFERENCES dive_centers(id) ON DELETE CASCADE,
    cutoff_hours int NOT NULL DEFAULT 12,
    deposit_mode text NOT NULL DEFAULT 'none' CHECK (deposit_mode IN ('none', 'percent', 'fixed')),
    deposit_value numeric(10,2) NOT NULL DEFAULT 0,
    cancellation_policy text,
    no_show_fee_mode text NOT NULL DEFAULT 'none' CHECK (no_show_fee_mode IN ('none', 'percent', 'fixed')),
    no_show_fee_value numeric(10,2) NOT NULL DEFAULT 0,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- 4) operation_defaults
CREATE TABLE IF NOT EXISTS operation_defaults (
    dive_center_id uuid PRIMARY KEY REFERENCES dive_centers(id) ON DELETE CASCADE,
    default_boat_capacity int NOT NULL DEFAULT 20,
    guide_to_diver_ratio int NOT NULL DEFAULT 6,
    instructor_to_student_ratio int NOT NULL DEFAULT 4,
    max_depth_limit_m int NOT NULL DEFAULT 30,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- 5) boats
CREATE TABLE IF NOT EXISTS boats (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    dive_center_id uuid NOT NULL REFERENCES dive_centers(id) ON DELETE CASCADE,
    name text NOT NULL,
    registration_no text,
    capacity int NOT NULL DEFAULT 20,
    active boolean NOT NULL DEFAULT true,
    notes text,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_boats_dive_center_active ON boats(dive_center_id, active);
CREATE INDEX IF NOT EXISTS idx_boats_dive_center_id ON boats(dive_center_id);

-- 6) dive_sites
CREATE TABLE IF NOT EXISTS dive_sites (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    dive_center_id uuid NOT NULL REFERENCES dive_centers(id) ON DELETE CASCADE,
    name text NOT NULL,
    island text,
    atoll text,
    latitude numeric(9,6),
    longitude numeric(9,6),
    difficulty text NOT NULL DEFAULT 'beginner' CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')),
    max_depth_m int,
    current_level text CHECK (current_level IN ('low', 'medium', 'high')),
    notes text,
    active boolean NOT NULL DEFAULT true,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_dive_sites_dive_center_active ON dive_sites(dive_center_id, active);
CREATE INDEX IF NOT EXISTS idx_dive_sites_dive_center_name ON dive_sites(dive_center_id, name);

-- 7) trip_templates
CREATE TABLE IF NOT EXISTS trip_templates (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    dive_center_id uuid NOT NULL REFERENCES dive_centers(id) ON DELETE CASCADE,
    name text NOT NULL,
    start_time time,
    end_time time,
    default_capacity int,
    default_boat_id uuid REFERENCES boats(id) ON DELETE SET NULL,
    default_sites uuid[],
    requires_boat boolean NOT NULL DEFAULT true,
    notes text,
    active boolean NOT NULL DEFAULT true,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_trip_templates_dive_center_active ON trip_templates(dive_center_id, active);
CREATE INDEX IF NOT EXISTS idx_trip_templates_dive_center_name ON trip_templates(dive_center_id, name);

-- 8) products
CREATE TABLE IF NOT EXISTS products (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    dive_center_id uuid NOT NULL REFERENCES dive_centers(id) ON DELETE CASCADE,
    type text NOT NULL CHECK (type IN ('dive', 'course', 'rental', 'retail', 'room')),
    name text NOT NULL,
    description text,
    sku text,
    duration_minutes int,
    capacity int,
    price numeric(10,2) NOT NULL DEFAULT 0,
    tax_behavior text NOT NULL DEFAULT 'default' CHECK (tax_behavior IN ('default', 'tax_exempt')),
    active boolean NOT NULL DEFAULT true,
    image_path text,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now(),
    UNIQUE(dive_center_id, type, name)
);

CREATE INDEX IF NOT EXISTS idx_products_dive_center_type ON products(dive_center_id, type);
CREATE INDEX IF NOT EXISTS idx_products_dive_center_active ON products(dive_center_id, active);

-- 9) onboarding_state
CREATE TABLE IF NOT EXISTS onboarding_state (
    dive_center_id uuid PRIMARY KEY REFERENCES dive_centers(id) ON DELETE CASCADE,
    business_info_done boolean NOT NULL DEFAULT false,
    settings_done boolean NOT NULL DEFAULT false,
    booking_rules_done boolean NOT NULL DEFAULT false,
    defaults_done boolean NOT NULL DEFAULT false,
    boats_done boolean NOT NULL DEFAULT false,
    sites_done boolean NOT NULL DEFAULT false,
    templates_done boolean NOT NULL DEFAULT false,
    products_done boolean NOT NULL DEFAULT false,
    completed_at timestamptz,
    updated_at timestamptz DEFAULT now()
);

-- =====================================================
-- UPDATED_AT TRIGGERS
-- =====================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_dive_center_settings_updated_at BEFORE UPDATE ON dive_center_settings FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_dive_center_profile_updated_at BEFORE UPDATE ON dive_center_profile FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_booking_rules_updated_at BEFORE UPDATE ON booking_rules FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_operation_defaults_updated_at BEFORE UPDATE ON operation_defaults FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_boats_updated_at BEFORE UPDATE ON boats FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_dive_sites_updated_at BEFORE UPDATE ON dive_sites FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_trip_templates_updated_at BEFORE UPDATE ON trip_templates FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON products FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_onboarding_state_updated_at BEFORE UPDATE ON onboarding_state FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- RLS POLICIES
-- =====================================================

ALTER TABLE dive_center_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE dive_center_profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE booking_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE operation_defaults ENABLE ROW LEVEL SECURITY;
ALTER TABLE boats ENABLE ROW LEVEL SECURITY;
ALTER TABLE dive_sites ENABLE ROW LEVEL SECURITY;
ALTER TABLE trip_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE onboarding_state ENABLE ROW LEVEL SECURITY;

-- dive_center_settings policies
CREATE POLICY "Users can view their dive center settings"
    ON dive_center_settings FOR SELECT
    USING (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

CREATE POLICY "Users can insert their dive center settings"
    ON dive_center_settings FOR INSERT
    WITH CHECK (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

CREATE POLICY "Users can update their dive center settings"
    ON dive_center_settings FOR UPDATE
    USING (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

CREATE POLICY "Users can delete their dive center settings"
    ON dive_center_settings FOR DELETE
    USING (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

-- dive_center_profile policies
CREATE POLICY "Users can view their dive center profile"
    ON dive_center_profile FOR SELECT
    USING (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

CREATE POLICY "Users can insert their dive center profile"
    ON dive_center_profile FOR INSERT
    WITH CHECK (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

CREATE POLICY "Users can update their dive center profile"
    ON dive_center_profile FOR UPDATE
    USING (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

CREATE POLICY "Users can delete their dive center profile"
    ON dive_center_profile FOR DELETE
    USING (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

-- booking_rules policies
CREATE POLICY "Users can view their booking rules"
    ON booking_rules FOR SELECT
    USING (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

CREATE POLICY "Users can insert their booking rules"
    ON booking_rules FOR INSERT
    WITH CHECK (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

CREATE POLICY "Users can update their booking rules"
    ON booking_rules FOR UPDATE
    USING (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

CREATE POLICY "Users can delete their booking rules"
    ON booking_rules FOR DELETE
    USING (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

-- operation_defaults policies
CREATE POLICY "Users can view their operation defaults"
    ON operation_defaults FOR SELECT
    USING (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

CREATE POLICY "Users can insert their operation defaults"
    ON operation_defaults FOR INSERT
    WITH CHECK (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

CREATE POLICY "Users can update their operation defaults"
    ON operation_defaults FOR UPDATE
    USING (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

CREATE POLICY "Users can delete their operation defaults"
    ON operation_defaults FOR DELETE
    USING (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

-- boats policies
CREATE POLICY "Users can view their boats"
    ON boats FOR SELECT
    USING (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

CREATE POLICY "Users can insert their boats"
    ON boats FOR INSERT
    WITH CHECK (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

CREATE POLICY "Users can update their boats"
    ON boats FOR UPDATE
    USING (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

CREATE POLICY "Users can delete their boats"
    ON boats FOR DELETE
    USING (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

-- dive_sites policies
CREATE POLICY "Users can view their dive sites"
    ON dive_sites FOR SELECT
    USING (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

CREATE POLICY "Users can insert their dive sites"
    ON dive_sites FOR INSERT
    WITH CHECK (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

CREATE POLICY "Users can update their dive sites"
    ON dive_sites FOR UPDATE
    USING (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

CREATE POLICY "Users can delete their dive sites"
    ON dive_sites FOR DELETE
    USING (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

-- trip_templates policies
CREATE POLICY "Users can view their trip templates"
    ON trip_templates FOR SELECT
    USING (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

CREATE POLICY "Users can insert their trip templates"
    ON trip_templates FOR INSERT
    WITH CHECK (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

CREATE POLICY "Users can update their trip templates"
    ON trip_templates FOR UPDATE
    USING (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

CREATE POLICY "Users can delete their trip templates"
    ON trip_templates FOR DELETE
    USING (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

-- products policies
CREATE POLICY "Users can view their products"
    ON products FOR SELECT
    USING (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

CREATE POLICY "Users can insert their products"
    ON products FOR INSERT
    WITH CHECK (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

CREATE POLICY "Users can update their products"
    ON products FOR UPDATE
    USING (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

CREATE POLICY "Users can delete their products"
    ON products FOR DELETE
    USING (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

-- onboarding_state policies
CREATE POLICY "Users can view their onboarding state"
    ON onboarding_state FOR SELECT
    USING (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

CREATE POLICY "Users can insert their onboarding state"
    ON onboarding_state FOR INSERT
    WITH CHECK (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

CREATE POLICY "Users can update their onboarding state"
    ON onboarding_state FOR UPDATE
    USING (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

CREATE POLICY "Users can delete their onboarding state"
    ON onboarding_state FOR DELETE
    USING (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

-- =====================================================
-- HELPER FUNCTION: ensure_phase2_defaults
-- =====================================================

CREATE OR REPLACE FUNCTION ensure_phase2_defaults(p_dive_center_id uuid)
RETURNS void AS $$
BEGIN
    -- Insert default settings if not exists
    INSERT INTO dive_center_settings (dive_center_id)
    VALUES (p_dive_center_id)
    ON CONFLICT (dive_center_id) DO NOTHING;

    -- Insert default profile if not exists
    INSERT INTO dive_center_profile (dive_center_id)
    VALUES (p_dive_center_id)
    ON CONFLICT (dive_center_id) DO NOTHING;

    -- Insert default booking rules if not exists
    INSERT INTO booking_rules (dive_center_id)
    VALUES (p_dive_center_id)
    ON CONFLICT (dive_center_id) DO NOTHING;

    -- Insert default operation defaults if not exists
    INSERT INTO operation_defaults (dive_center_id)
    VALUES (p_dive_center_id)
    ON CONFLICT (dive_center_id) DO NOTHING;

    -- Insert default onboarding state if not exists
    INSERT INTO onboarding_state (dive_center_id)
    VALUES (p_dive_center_id)
    ON CONFLICT (dive_center_id) DO NOTHING;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- STORAGE BUCKETS (Run these separately in Supabase Dashboard)
-- =====================================================

-- Create dive-center-logos bucket
-- INSERT INTO storage.buckets (id, name, public) VALUES ('dive-center-logos', 'dive-center-logos', false);

-- Create product-images bucket
-- INSERT INTO storage.buckets (id, name, public) VALUES ('product-images', 'product-images', false);

-- Storage policies for dive-center-logos
-- CREATE POLICY "Users can upload their dive center logo"
--     ON storage.objects FOR INSERT
--     WITH CHECK (bucket_id = 'dive-center-logos' AND (storage.foldername(name))[1] = get_my_dive_center_id()::text);

-- CREATE POLICY "Users can view their dive center logo"
--     ON storage.objects FOR SELECT
--     USING (bucket_id = 'dive-center-logos' AND ((storage.foldername(name))[1] = get_my_dive_center_id()::text OR is_platform_admin()));

-- CREATE POLICY "Users can update their dive center logo"
--     ON storage.objects FOR UPDATE
--     USING (bucket_id = 'dive-center-logos' AND (storage.foldername(name))[1] = get_my_dive_center_id()::text);

-- CREATE POLICY "Users can delete their dive center logo"
--     ON storage.objects FOR DELETE
--     USING (bucket_id = 'dive-center-logos' AND (storage.foldername(name))[1] = get_my_dive_center_id()::text);

-- Storage policies for product-images
-- CREATE POLICY "Users can upload their product images"
--     ON storage.objects FOR INSERT
--     WITH CHECK (bucket_id = 'product-images' AND (storage.foldername(name))[1] = get_my_dive_center_id()::text);

-- CREATE POLICY "Users can view their product images"
--     ON storage.objects FOR SELECT
--     USING (bucket_id = 'product-images' AND ((storage.foldername(name))[1] = get_my_dive_center_id()::text OR is_platform_admin()));

-- CREATE POLICY "Users can update their product images"
--     ON storage.objects FOR UPDATE
--     USING (bucket_id = 'product-images' AND (storage.foldername(name))[1] = get_my_dive_center_id()::text);

-- CREATE POLICY "Users can delete their product images"
--     ON storage.objects FOR DELETE
--     USING (bucket_id = 'product-images' AND (storage.foldername(name))[1] = get_my_dive_center_id()::text);
