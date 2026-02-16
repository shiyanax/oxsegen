-- Phase 6: Trips, Roster, Manifests

-- 1. Trips Table
create table if not exists trips (
    id uuid primary key default gen_random_uuid(),
    dive_center_id uuid not null references dive_centers(id) on delete cascade,
    session_id uuid null references scheduled_sessions(id) on delete set null,
    trip_type text not null check (trip_type in ('boat_dive','shore_dive','course_open_water','course_confined','snorkeling','other')),
    title text not null,
    starts_at timestamptz not null,
    ends_at timestamptz not null,
    fleet_mode text not null default 'boat' check (fleet_mode in ('boat','none')),
    boat_id uuid null references fleet(id) on delete set null,
    capacity_total int not null default 0,
    capacity_reserved int not null default 0,
    meeting_point text null,
    pickup_time text null,
    notes text null,
    status text not null default 'planned' check (status in ('planned','ready','in_progress','completed','cancelled')),
    created_by uuid null references auth.users(id) on delete set null,
    created_at timestamptz default now(),
    updated_at timestamptz default now(),
    
    constraint chk_trip_fleet_mode check (
        (fleet_mode='boat' and boat_id is not null) or
        (fleet_mode='none' and boat_id is null)
    )
);

create index idx_trips_dive_center_starts_at on trips(dive_center_id, starts_at);
create index idx_trips_dive_center_status on trips(dive_center_id, status);

-- 2. Trip Dive Sites
create table if not exists trip_dive_sites (
    id uuid primary key default gen_random_uuid(),
    dive_center_id uuid not null references dive_centers(id) on delete cascade,
    trip_id uuid not null references trips(id) on delete cascade,
    dive_site_id uuid not null references dive_sites(id) on delete restrict,
    order_no int not null default 1,
    notes text null
);

create index idx_trip_sites_trip_order on trip_dive_sites(trip_id, order_no);

-- 3. Trip Roster Customers
create table if not exists trip_roster_customers (
    id uuid primary key default gen_random_uuid(),
    dive_center_id uuid not null references dive_centers(id) on delete cascade,
    trip_id uuid not null references trips(id) on delete cascade,
    customer_id uuid not null references customers(id) on delete restrict,
    booking_id uuid null references bookings(id) on delete set null,
    seat_qty int not null default 1,
    status text not null default 'booked' check (status in ('booked','checked_in','no_show','cancelled')),
    special_notes text null,
    buddy_group text null,
    created_at timestamptz default now(),
    
    unique(trip_id, customer_id)
);

create index idx_roster_customers_trip on trip_roster_customers(trip_id);
create index idx_roster_customers_customer on trip_roster_customers(customer_id);

-- 4. Trip Roster Staff
create table if not exists trip_roster_staff (
    id uuid primary key default gen_random_uuid(),
    dive_center_id uuid not null references dive_centers(id) on delete cascade,
    trip_id uuid not null references trips(id) on delete cascade,
    staff_user_id uuid not null references auth.users(id) on delete cascade,
    role text not null check (role in ('instructor','divemaster','captain','crew','photographer','front_desk','other')),
    status text not null default 'assigned' check (status in ('assigned','confirmed','cancelled')),
    notes text null,
    created_at timestamptz default now(),
    
    unique(trip_id, staff_user_id, role)
);

create index idx_roster_staff_trip on trip_roster_staff(trip_id);
create index idx_roster_staff_user on trip_roster_staff(staff_user_id);

-- 5. Trip Manifests
create table if not exists trip_manifests (
    id uuid primary key default gen_random_uuid(),
    dive_center_id uuid not null references dive_centers(id) on delete cascade,
    trip_id uuid not null references trips(id) on delete cascade,
    manifest_version int not null default 1,
    snapshot jsonb not null,
    created_by uuid null references auth.users(id) on delete set null,
    created_at timestamptz default now()
);

create index idx_manifests_trip_created on trip_manifests(trip_id, created_at desc);

-- 6. Trip Events
create table if not exists trip_events (
    id uuid primary key default gen_random_uuid(),
    dive_center_id uuid not null references dive_centers(id) on delete cascade,
    trip_id uuid not null references trips(id) on delete cascade,
    event_type text not null check (event_type in ('created','updated','roster_changed','status_changed','manifest_generated')),
    metadata jsonb not null default '{}'::jsonb,
    created_by uuid null references auth.users(id) on delete set null,
    created_at timestamptz default now()
);

create index idx_trip_events_trip on trip_events(trip_id);

-- RLS Policies
alter table trips enable row level security;
alter table trip_dive_sites enable row level security;
alter table trip_roster_customers enable row level security;
alter table trip_roster_staff enable row level security;
alter table trip_manifests enable row level security;
alter table trip_events enable row level security;

-- Helper for policies
create or replace function is_trip_admin_or_member(row_dc_id uuid) returns boolean as $$
begin
    return (
        row_dc_id = (select dive_center_id from dive_center_members where user_id = auth.uid() limit 1)
        or
        exists (select 1 from saas_admins where user_id = auth.uid())
    );
end;
$$ language plpgsql security definer;

-- Apply policies (Generic read/write for members)
create policy "Trips viewable by members" on trips for select using (is_trip_admin_or_member(dive_center_id));
create policy "Trips editable by members" on trips for all using (is_trip_admin_or_member(dive_center_id));

create policy "Trip sites viewable by members" on trip_dive_sites for select using (is_trip_admin_or_member(dive_center_id));
create policy "Trip sites editable by members" on trip_dive_sites for all using (is_trip_admin_or_member(dive_center_id));

create policy "Roster viewable by members" on trip_roster_customers for select using (is_trip_admin_or_member(dive_center_id));
create policy "Roster editable by members" on trip_roster_customers for all using (is_trip_admin_or_member(dive_center_id));

create policy "Staff roster viewable by members" on trip_roster_staff for select using (is_trip_admin_or_member(dive_center_id));
create policy "Staff roster editable by members" on trip_roster_staff for all using (is_trip_admin_or_member(dive_center_id));

create policy "Manifests viewable by members" on trip_manifests for select using (is_trip_admin_or_member(dive_center_id));
create policy "Manifests editable by members" on trip_manifests for all using (is_trip_admin_or_member(dive_center_id));

create policy "Events viewable by members" on trip_events for select using (is_trip_admin_or_member(dive_center_id));
create policy "Events editable by members" on trip_events for all using (is_trip_admin_or_member(dive_center_id));


-- RPCs for Capacity Management

-- 1. Add Customer to Trip
create or replace function rpc_add_customer_to_trip(
    p_trip_id uuid,
    p_customer_id uuid,
    p_seat_qty int,
    p_booking_id uuid default null,
    p_notes text default null
) returns jsonb as $$
declare
    v_trip_capacity int;
    v_trip_reserved int;
    v_dc_id uuid;
    v_roster_id uuid;
begin
    -- Lock trip row
    select dive_center_id, capacity_total, capacity_reserved 
    into v_dc_id, v_trip_capacity, v_trip_reserved
    from trips 
    where id = p_trip_id for update;

    if not found then
        raise exception 'Trip not found';
    end if;

    -- Check capacity
    if (v_trip_reserved + p_seat_qty) > v_trip_capacity then
        raise exception 'Trip capacity exceeded';
    end if;

    -- Check if customer already exists on this trip
    if exists (select 1 from trip_roster_customers where trip_id = p_trip_id and customer_id = p_customer_id) then
        raise exception 'Customer already on this trip';
    end if;

    -- Insert into roster
    insert into trip_roster_customers (dive_center_id, trip_id, customer_id, booking_id, seat_qty, special_notes)
    values (v_dc_id, p_trip_id, p_customer_id, p_booking_id, p_seat_qty, p_notes)
    returning id into v_roster_id;

    -- Update trip reserved capacity
    update trips 
    set capacity_reserved = capacity_reserved + p_seat_qty,
        updated_at = now()
    where id = p_trip_id;

    -- Log event
    insert into trip_events (dive_center_id, trip_id, event_type, metadata, created_by)
    values (v_dc_id, p_trip_id, 'roster_changed', jsonb_build_object('action', 'add_customer', 'customer_id', p_customer_id, 'seat_qty', p_seat_qty), auth.uid());

    return jsonb_build_object('success', true, 'roster_id', v_roster_id);
end;
$$ language plpgsql security definer;

-- 2. Remove Customer from Trip
create or replace function rpc_remove_customer_from_trip(
    p_trip_id uuid,
    p_customer_id uuid
) returns jsonb as $$
declare
    v_seat_qty int;
    v_dc_id uuid;
begin
    -- Lock trip row
    perform 1 from trips where id = p_trip_id for update;

    -- Get seat qty before delete
    select seat_qty, dive_center_id into v_seat_qty, v_dc_id
    from trip_roster_customers 
    where trip_id = p_trip_id and customer_id = p_customer_id;

    if not found then
        raise exception 'Customer not found on this trip';
    end if;

    -- Delete from roster
    delete from trip_roster_customers where trip_id = p_trip_id and customer_id = p_customer_id;

    -- Update trip reserved capacity
    update trips 
    set capacity_reserved = capacity_reserved - v_seat_qty,
        updated_at = now()
    where id = p_trip_id;

    -- Log event
    insert into trip_events (dive_center_id, trip_id, event_type, metadata, created_by)
    values (v_dc_id, p_trip_id, 'roster_changed', jsonb_build_object('action', 'remove_customer', 'customer_id', p_customer_id), auth.uid());

    return jsonb_build_object('success', true);
end;
$$ language plpgsql security definer;

-- 3. Add Staff to Trip
create or replace function rpc_add_staff_to_trip(
    p_trip_id uuid,
    p_staff_user_id uuid,
    p_role text,
    p_notes text default null
) returns jsonb as $$
declare
    v_dc_id uuid;
    v_roster_id uuid;
begin
    select dive_center_id into v_dc_id from trips where id = p_trip_id;

    if not found then
        raise exception 'Trip not found';
    end if;

    insert into trip_roster_staff (dive_center_id, trip_id, staff_user_id, role, notes)
    values (v_dc_id, p_trip_id, p_staff_user_id, p_role, p_notes)
    returning id into v_roster_id;

    -- Log event
    insert into trip_events (dive_center_id, trip_id, event_type, metadata, created_by)
    values (v_dc_id, p_trip_id, 'roster_changed', jsonb_build_object('action', 'add_staff', 'staff_id', p_staff_user_id, 'role', p_role), auth.uid());

    return jsonb_build_object('success', true, 'roster_id', v_roster_id);
end;
$$ language plpgsql security definer;

-- 4. Remove Staff from Trip
create or replace function rpc_remove_staff_from_trip(
    p_trip_id uuid,
    p_staff_user_id uuid,
    p_role text
) returns jsonb as $$
declare
    v_dc_id uuid;
begin
    select dive_center_id into v_dc_id from trips where id = p_trip_id;
    
    delete from trip_roster_staff 
    where trip_id = p_trip_id and staff_user_id = p_staff_user_id and role = p_role;

    -- Log event
    insert into trip_events (dive_center_id, trip_id, event_type, metadata, created_by)
    values (v_dc_id, p_trip_id, 'roster_changed', jsonb_build_object('action', 'remove_staff', 'staff_id', p_staff_user_id), auth.uid());

    return jsonb_build_object('success', true);
end;
$$ language plpgsql security definer;

-- Insert fake data for testing if RLS allows or via seed script later
-- We will rely on UI to create initial data
