-- ========================================================
-- PHASE 5: BOOKING ENGINE & SCHEDULING
-- ========================================================

-- 1) SCHEDULED SESSIONS (Calendar Objects with Capacity)
create table if not exists scheduled_sessions (
    id uuid primary key default gen_random_uuid(),
    dive_center_id uuid not null references dive_centers(id) on delete cascade,
    session_type text not null check (session_type in ('dive_trip','course','room_block','other')),
    title text not null,
    starts_at timestamptz not null,
    ends_at timestamptz not null,
    capacity_total int not null default 0,
    capacity_reserved int not null default 0,
    location text,
    boat_id uuid references boats(id) on delete set null,
    dive_site_id uuid references dive_sites(id) on delete set null,
    trip_template_id uuid references trip_templates(id) on delete set null,
    product_id uuid references products(id) on delete set null,
    status text not null default 'scheduled' check (status in ('scheduled','cancelled','completed')),
    notes text,
    created_at timestamptz default now(),
    updated_at timestamptz default now()
);

-- 2) BOOKINGS (Master Record)
create table if not exists bookings (
    id uuid primary key default gen_random_uuid(),
    dive_center_id uuid not null references dive_centers(id) on delete cascade,
    customer_id uuid not null references customers(id) on delete restrict,
    registration_id uuid references registrations(id) on delete set null,
    booking_no text unique,
    status text not null default 'inquiry' 
        check (status in ('inquiry','reserved','confirmed','checked_in','completed','cancelled','no_show')),
    currency text not null default 'USD',
    subtotal numeric(12,2) not null default 0,
    discount_total numeric(12,2) not null default 0,
    tax_total numeric(12,2) not null default 0,
    total numeric(12,2) not null default 0,
    deposit_required numeric(12,2) not null default 0,
    deposit_paid numeric(12,2) not null default 0,
    balance_due numeric(12,2) not null default 0,
    notes text,
    created_by uuid references auth.users(id) on delete set null,
    created_at timestamptz default now(),
    updated_at timestamptz default now()
);

-- 3) BOOKING ITEMS (Line Items)
create table if not exists booking_items (
    id uuid primary key default gen_random_uuid(),
    dive_center_id uuid not null references dive_centers(id) on delete cascade,
    booking_id uuid not null references bookings(id) on delete cascade,
    item_type text not null check (item_type in ('dive','course','rental','retail','room','addon','fee')),
    product_id uuid references products(id) on delete set null,
    session_id uuid references scheduled_sessions(id) on delete set null,
    title text not null,
    qty int not null default 1,
    unit_price numeric(12,2) not null default 0,
    line_total numeric(12,2) not null default 0,
    meta jsonb not null default '{}'::jsonb,
    created_at timestamptz default now()
);

-- 4) BOOKING PAYMENTS
create table if not exists booking_payments (
    id uuid primary key default gen_random_uuid(),
    dive_center_id uuid not null references dive_centers(id) on delete cascade,
    booking_id uuid not null references bookings(id) on delete cascade,
    amount numeric(12,2) not null,
    method text not null default 'cash' check (method in ('cash','card','bank_transfer','online_link','other')),
    reference text,
    paid_at timestamptz not null default now(),
    recorded_by uuid references auth.users(id) on delete set null,
    notes text,
    created_at timestamptz default now()
);

-- 5) BOOKING STATUS EVENTS (Audit Log)
create table if not exists booking_status_events (
    id uuid primary key default gen_random_uuid(),
    dive_center_id uuid not null references dive_centers(id) on delete cascade,
    booking_id uuid not null references bookings(id) on delete cascade,
    from_status text,
    to_status text not null,
    changed_by uuid references auth.users(id) on delete set null,
    reason text,
    created_at timestamptz default now()
);

-- ========================================================
-- INDEXES
-- ========================================================
create index idx_sessions_center_time on scheduled_sessions(dive_center_id, starts_at);
create index idx_bookings_center_date on bookings(dive_center_id, created_at desc);
create index idx_bookings_customer on bookings(customer_id);
create index idx_booking_items_session on booking_items(session_id);
create index idx_payments_booking on booking_payments(booking_id);

-- ========================================================
-- RLS POLICIES
-- ========================================================
alter table scheduled_sessions enable row level security;
alter table bookings enable row level security;
alter table booking_items enable row level security;
alter table booking_payments enable row level security;
alter table booking_status_events enable row level security;

-- Simple generic policy for tenant isolation
create policy "Tenant self-service scheduled_sessions" on scheduled_sessions
    for all to authenticated using (dive_center_id = get_my_dive_center_id())
    with check (dive_center_id = get_my_dive_center_id());

create policy "Tenant self-service bookings" on bookings
    for all to authenticated using (dive_center_id = get_my_dive_center_id())
    with check (dive_center_id = get_my_dive_center_id());

create policy "Tenant self-service booking_items" on booking_items
    for all to authenticated using (dive_center_id = get_my_dive_center_id())
    with check (dive_center_id = get_my_dive_center_id());

create policy "Tenant self-service booking_payments" on booking_payments
    for all to authenticated using (dive_center_id = get_my_dive_center_id())
    with check (dive_center_id = get_my_dive_center_id());

create policy "Tenant self-service status_events" on booking_status_events
    for all to authenticated using (dive_center_id = get_my_dive_center_id())
    with check (dive_center_id = get_my_dive_center_id());

-- ========================================================
-- RPC FUNCTIONS (ATOMIC UPDATES)
-- ========================================================

-- Atomic add item to session with capacity check
create or replace function rpc_add_booking_item_to_session(
    p_booking_id uuid,
    p_session_id uuid,
    p_qty int,
    p_title text,
    p_unit_price numeric,
    p_item_type text,
    p_product_id uuid,
    p_meta jsonb
)
returns booking_items
language plpgsql
security definer
as $$
declare
    v_session scheduled_sessions;
    v_item booking_items;
    v_center_id uuid;
begin
    -- 1) Get center ID and lock session for update
    select * into v_session from scheduled_sessions where id = p_session_id for update;
    if not found then raise exception 'Session not found'; end if;
    
    v_center_id := get_my_dive_center_id();
    if v_session.dive_center_id != v_center_id then 
        raise exception 'Unauthorized'; 
    end if;

    -- 2) Check capacity
    if (v_session.capacity_reserved + p_qty) > v_session.capacity_total then
        raise exception 'Capacity exceeded. Only % seats left.', (v_session.capacity_total - v_session.capacity_reserved);
    end if;

    -- 3) Create item
    insert into booking_items (
        dive_center_id, booking_id, session_id, title, qty, unit_price, line_total, item_type, product_id, meta
    ) values (
        v_center_id, p_booking_id, p_session_id, p_title, p_qty, p_unit_price, (p_unit_price * p_qty), p_item_type, p_product_id, p_meta
    ) returning * into v_item;

    -- 4) Update session
    update scheduled_sessions 
    set capacity_reserved = capacity_reserved + p_qty,
        updated_at = now()
    where id = p_session_id;

    return v_item;
end;
$$;

-- Atomic remove item
create or replace function rpc_remove_booking_item_from_session(p_item_id uuid)
returns void
language plpgsql
security definer
as $$
declare
    v_item booking_items;
begin
    select * into v_item from booking_items where id = p_item_id for update;
    if not found then return; end if;

    -- If has session, release capacity
    if v_item.session_id is not null then
        update scheduled_sessions 
        set capacity_reserved = capacity_reserved - v_item.qty
        where id = v_item.session_id;
    end if;

    delete from booking_items where id = p_item_id;
end;
$$;

-- Recurring total recalculation trigger
create or replace function fn_recalc_booking_totals()
returns trigger language plpgsql as $$
declare
    v_subtotal numeric;
    v_paid numeric;
begin
    -- items
    select coalesce(sum(line_total), 0) into v_subtotal from booking_items where booking_id = coalesce(new.booking_id, old.booking_id);
    -- payments
    select coalesce(sum(amount), 0) into v_paid from booking_payments where booking_id = coalesce(new.booking_id, old.booking_id);
    
    update bookings set 
        subtotal = v_subtotal,
        total = v_subtotal - discount_total + tax_total,
        deposit_paid = v_paid,
        balance_due = (v_subtotal - discount_total + tax_total) - v_paid,
        updated_at = now()
    where id = coalesce(new.booking_id, old.booking_id);
    
    return null;
end;
$$;

create trigger tr_recalc_items after insert or update or delete on booking_items
    for each row execute function fn_recalc_booking_totals();

create trigger tr_recalc_payments after insert or update or delete on booking_payments
    for each row execute function fn_recalc_booking_totals();

-- Audit log trigger
create or replace function fn_audit_booking_status()
returns trigger language plpgsql as $$
begin
    if old.status != new.status then
        insert into booking_status_events (dive_center_id, booking_id, from_status, to_status, changed_by)
        values (new.dive_center_id, new.id, old.status, new.status, auth.uid());
        
        -- Release capacity if cancelled
        if new.status in ('cancelled', 'no_show') then
            update scheduled_sessions ss
            set capacity_reserved = ss.capacity_reserved - bi.qty
            from booking_items bi
            where bi.booking_id = new.id and bi.session_id = ss.id;
        end if;
    end if;
    return new;
end;
$$;

create trigger tr_audit_booking_status before update on bookings
    for each row execute function fn_audit_booking_status();

-- Booking No Generation
create or replace function fn_generate_booking_no()
returns trigger language plpgsql as $$
begin
    if new.booking_no is null then
        new.booking_no := 'BK-' || upper(substring(replace(gen_random_uuid()::text, '-', ''), 1, 8));
    end if;
    return new;
end;
$$;

create trigger tr_booking_no before insert on bookings
    for each row execute function fn_generate_booking_no();
