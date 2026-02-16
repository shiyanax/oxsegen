-- Phase 8: Inventory + Rental + Service Management

-- 1. rental_items
CREATE TABLE IF NOT EXISTS rental_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    dive_center_id UUID NOT NULL REFERENCES dive_centers(id) ON DELETE CASCADE,
    category TEXT NOT NULL CHECK (category IN ('bcd','regulator','wetsuit','fins','mask','computer','torch','smb','weight_belt','tank','other')),
    brand TEXT NOT NULL,
    model TEXT NOT NULL,
    serial_number TEXT NOT NULL,
    size TEXT,
    color TEXT,
    purchase_date DATE,
    purchase_cost NUMERIC(10,2),
    condition TEXT CHECK (condition IN ('new','good','fair','poor')) DEFAULT 'good',
    status TEXT CHECK (status IN ('available','assigned','in_service','retired','lost')) DEFAULT 'available',
    service_interval_days INTEGER, -- e.g. 365
    last_service_date DATE,
    next_service_due DATE,
    photo_urls TEXT[],
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(dive_center_id, serial_number)
);

CREATE INDEX idx_rental_items_category ON rental_items(dive_center_id, category);
CREATE INDEX idx_rental_items_status ON rental_items(dive_center_id, status);

-- 2. rental_assignments
CREATE TABLE IF NOT EXISTS rental_assignments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    dive_center_id UUID NOT NULL REFERENCES dive_centers(id) ON DELETE CASCADE,
    trip_id UUID NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
    customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE RESTRICT,
    rental_item_id UUID NOT NULL REFERENCES rental_items(id) ON DELETE RESTRICT,
    assigned_at TIMESTAMPTZ DEFAULT NOW(),
    assigned_by UUID REFERENCES auth.users(id),
    returned_at TIMESTAMPTZ,
    returned_condition TEXT CHECK (returned_condition IN ('good','damaged','lost')),
    damage_notes TEXT,
    damage_fee NUMERIC(10,2),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    -- Can't assign same item twice if not returned
    -- We enforce logic via app/trigger, but index helps
    UNIQUE(trip_id, rental_item_id) -- One item per trip assignment usually (unless returned and reassigned?)
);

CREATE INDEX idx_rental_assign_trip ON rental_assignments(trip_id);
CREATE INDEX idx_rental_assign_cust ON rental_assignments(customer_id);
CREATE INDEX idx_rental_assign_item ON rental_assignments(rental_item_id);

-- 3. rental_damage_logs
CREATE TABLE IF NOT EXISTS rental_damage_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    dive_center_id UUID NOT NULL REFERENCES dive_centers(id) ON DELETE CASCADE,
    rental_item_id UUID NOT NULL REFERENCES rental_items(id) ON DELETE RESTRICT,
    trip_id UUID REFERENCES trips(id) ON DELETE SET NULL,
    customer_id UUID REFERENCES customers(id) ON DELETE SET NULL,
    damage_type TEXT NOT NULL CHECK (damage_type IN ('minor','major','lost')),
    description TEXT,
    estimated_cost NUMERIC(10,2),
    charged_to_customer BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_damage_item ON rental_damage_logs(rental_item_id);

-- 4. rental_service_logs
CREATE TABLE IF NOT EXISTS rental_service_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    dive_center_id UUID NOT NULL REFERENCES dive_centers(id) ON DELETE CASCADE,
    rental_item_id UUID NOT NULL REFERENCES rental_items(id) ON DELETE RESTRICT,
    service_type TEXT NOT NULL,
    service_vendor TEXT,
    service_cost NUMERIC(10,2),
    service_date DATE NOT NULL DEFAULT CURRENT_DATE,
    next_due_date DATE,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_service_item ON rental_service_logs(rental_item_id);

-- 5. retail_products
CREATE TABLE IF NOT EXISTS retail_products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    dive_center_id UUID NOT NULL REFERENCES dive_centers(id) ON DELETE CASCADE,
    sku TEXT NOT NULL,
    name TEXT NOT NULL,
    category TEXT,
    cost_price NUMERIC(10,2) DEFAULT 0,
    sell_price NUMERIC(10,2) DEFAULT 0,
    stock_quantity INTEGER DEFAULT 0,
    reorder_threshold INTEGER DEFAULT 5,
    supplier TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(dive_center_id, sku)
);

CREATE INDEX idx_retail_stock ON retail_products(dive_center_id, stock_quantity);

-- 6. retail_stock_movements
CREATE TABLE IF NOT EXISTS retail_stock_movements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    dive_center_id UUID NOT NULL REFERENCES dive_centers(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES retail_products(id) ON DELETE CASCADE,
    movement_type TEXT CHECK (movement_type IN ('in','out','adjustment','sale')),
    quantity INTEGER NOT NULL, -- positive or negative? usually explicit + for in, - for out
    reference TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_stock_prod ON retail_stock_movements(product_id);

-- TRIGGERS

-- A. Auto update rental status on assignment
CREATE OR REPLACE FUNCTION update_rental_status_on_assign()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE rental_items SET status = 'assigned' WHERE id = NEW.rental_item_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_rental_assign
AFTER INSERT ON rental_assignments
FOR EACH ROW EXECUTE FUNCTION update_rental_status_on_assign();

-- B. Auto update rental status on return (handled by app logic usually for complex conditions, but simple trigger helps)
-- If return date is set, check condition
CREATE OR REPLACE FUNCTION update_rental_status_on_return()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.returned_at IS NOT NULL AND OLD.returned_at IS NULL THEN
        IF NEW.returned_condition = 'good' THEN
            UPDATE rental_items SET status = 'available' WHERE id = NEW.rental_item_id;
        ELSIF NEW.returned_condition = 'damaged' THEN
            -- Log handled separately usually, but status avlbl but maybe check notes
            UPDATE rental_items SET status = 'available', condition = 'fair' WHERE id = NEW.rental_item_id;
        ELSIF NEW.returned_condition = 'lost' THEN
             UPDATE rental_items SET status = 'lost' WHERE id = NEW.rental_item_id;
        END IF;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_rental_return
AFTER UPDATE ON rental_assignments
FOR EACH ROW EXECUTE FUNCTION update_rental_status_on_return();

-- C. Retail Stock calculation
CREATE OR REPLACE FUNCTION update_retail_stock()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.movement_type IN ('in', 'adjustment') THEN
        UPDATE retail_products SET stock_quantity = stock_quantity + NEW.quantity WHERE id = NEW.product_id;
    ELSIF NEW.movement_type IN ('out', 'sale') THEN
        UPDATE retail_products SET stock_quantity = stock_quantity - ABS(NEW.quantity) WHERE id = NEW.product_id;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_retail_movement
AFTER INSERT ON retail_stock_movements
FOR EACH ROW EXECUTE FUNCTION update_retail_stock();

-- RLS
ALTER TABLE rental_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE rental_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE rental_damage_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE rental_service_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE retail_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE retail_stock_movements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "View rental items" ON rental_items FOR SELECT USING (dive_center_id = get_my_dive_center_id() OR is_platform_admin());
CREATE POLICY "Manage rental items" ON rental_items FOR ALL USING (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

CREATE POLICY "View assignments" ON rental_assignments FOR SELECT USING (dive_center_id = get_my_dive_center_id() OR is_platform_admin());
CREATE POLICY "Manage assignments" ON rental_assignments FOR ALL USING (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

CREATE POLICY "View damage logs" ON rental_damage_logs FOR SELECT USING (dive_center_id = get_my_dive_center_id() OR is_platform_admin());
CREATE POLICY "Manage damage logs" ON rental_damage_logs FOR ALL USING (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

CREATE POLICY "View service logs" ON rental_service_logs FOR SELECT USING (dive_center_id = get_my_dive_center_id() OR is_platform_admin());
CREATE POLICY "Manage service logs" ON rental_service_logs FOR ALL USING (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

CREATE POLICY "View retail" ON retail_products FOR SELECT USING (dive_center_id = get_my_dive_center_id() OR is_platform_admin());
CREATE POLICY "Manage retail" ON retail_products FOR ALL USING (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

CREATE POLICY "View stock logs" ON retail_stock_movements FOR SELECT USING (dive_center_id = get_my_dive_center_id() OR is_platform_admin());
CREATE POLICY "Manage stock logs" ON retail_stock_movements FOR ALL USING (dive_center_id = get_my_dive_center_id() OR is_platform_admin());

-- DEMO DATA (Insert if dive center exists)
DO $$
DECLARE
    dc_id UUID;
BEGIN
    SELECT id INTO dc_id FROM dive_centers LIMIT 1;

    IF dc_id IS NOT NULL THEN
        -- Items
        INSERT INTO rental_items (dive_center_id, category, brand, model, serial_number, size, status, condition, service_interval_days, last_service_date, next_service_due)
        VALUES
        (dc_id, 'bcd', 'Scubapro', 'Level', 'S-1001', 'M', 'available', 'good', 365, '2024-01-01', '2025-01-01'),
        (dc_id, 'bcd', 'Aqualung', 'Pro HD', 'A-2002', 'L', 'available', 'fair', 365, '2023-06-01', '2024-06-01'), -- Due soon/overdue depending on date
        (dc_id, 'regulator', 'Apeks', 'XTX200', 'AP-3003', NULL, 'in_service', 'good', 180, '2023-12-01', '2024-06-01'),
        (dc_id, 'fins', 'Mares', 'Avanti Quattro', 'M-4004', 'R', 'available', 'new', NULL, NULL, NULL),
        (dc_id, 'tank', 'Luxfer', 'S80', 'L-5005', NULL, 'available', 'good', 365, '2024-01-01', '2025-01-01');

        -- Retail
        INSERT INTO retail_products (dive_center_id, sku, name, category, cost_price, sell_price, stock_quantity, reorder_threshold)
        VALUES
        (dc_id, 'LOG-001', 'Logbook Refill', 'Accessories', 5.00, 15.00, 50, 10),
        (dc_id, 'TSHIRT-001', 'Dive Center Tee', 'Apparel', 12.00, 35.00, 4, 10); -- Below threshold
    END IF;
END $$;
