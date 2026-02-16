-- Phase 9: Machines & Maintenance Deployment

-- 1. Extend Fleet (Boats)
-- Check if columns exist first to avoid errors (idempotent style is harder in pure SQL without PL/pgSQL, but add column if not exists is supported in recent PG)
do $$
begin
  if not exists (select 1 from information_schema.columns where table_name = 'fleet' and column_name = 'engine_hours') then
    alter table fleet add column engine_hours numeric(10,1) not null default 0;
  end if;
  if not exists (select 1 from information_schema.columns where table_name = 'fleet' and column_name = 'registration_no') then
    alter table fleet add column registration_no text null;
  end if;
end $$;

-- 2. Compressors
create table if not exists compressors (
  id uuid primary key default gen_random_uuid(),
  dive_center_id uuid not null references dive_centers(id) on delete cascade,
  compressor_type text not null check (compressor_type in ('air','nitrox','backup','other')),
  name text not null,
  brand text,
  model text,
  serial_number text,
  install_date date,
  location text,
  running_hours numeric(10,1) not null default 0,
  status text not null default 'active' check (status in ('active','inactive','out_of_service','retired')),
  notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(dive_center_id, name)
);
create index if not exists idx_compressors_dc_status on compressors(dive_center_id, status);

-- Compressor Rules
create table if not exists compressor_maintenance_rules (
  id uuid primary key default gen_random_uuid(),
  dive_center_id uuid not null references dive_centers(id) on delete cascade,
  compressor_id uuid not null references compressors(id) on delete cascade,
  rule_type text not null check (rule_type in ('hours','days')),
  interval_value int not null,
  task_name text not null,
  vendor text,
  estimated_cost numeric(10,2),
  active boolean not null default true,
  created_at timestamptz default now()
);
create index if not exists idx_comp_rules_comp_active on compressor_maintenance_rules(compressor_id, active);

-- Compressor Logs
create table if not exists compressor_maintenance_logs (
  id uuid primary key default gen_random_uuid(),
  dive_center_id uuid not null references dive_centers(id) on delete cascade,
  compressor_id uuid not null references compressors(id) on delete cascade,
  rule_id uuid references compressor_maintenance_rules(id) on delete set null,
  performed_at date not null,
  running_hours_at_service numeric(10,1),
  task_name text not null,
  vendor text,
  cost numeric(10,2),
  notes text,
  attachment_paths text[],
  performed_by uuid references auth.users(id) on delete set null,
  created_at timestamptz default now()
);
create index if not exists idx_comp_logs_comp_date on compressor_maintenance_logs(compressor_id, performed_at desc);

-- 3. Cylinders
create table if not exists cylinders (
  id uuid primary key default gen_random_uuid(),
  dive_center_id uuid not null references dive_centers(id) on delete cascade,
  serial_number text not null,
  size_liters numeric(6,2),
  material text not null check (material in ('aluminum','steel','other')),
  valve_type text not null check (valve_type in ('din','yoke','both')),
  working_pressure_bar int,
  gas_rating text not null default 'air' check (gas_rating in ('air','nitrox_compatible','oxygen_clean')),
  vip_last_date date,
  vip_next_due date,
  hydro_last_date date,
  hydro_next_due date,
  status text not null default 'active' check (status in ('active','out_for_test','in_service','retired','lost')),
  notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(dive_center_id, serial_number)
);
create index if not exists idx_cylinders_dc_status on cylinders(dive_center_id, status);
create index if not exists idx_cylinders_dc_vip on cylinders(dive_center_id, vip_next_due);
create index if not exists idx_cylinders_dc_hydro on cylinders(dive_center_id, hydro_next_due);

-- 4. Fill Logs
create table if not exists fill_logs (
  id uuid primary key default gen_random_uuid(),
  dive_center_id uuid not null references dive_centers(id) on delete cascade,
  filled_at timestamptz not null default now(),
  fill_type text not null check (fill_type in ('air','nitrox')),
  cylinder_id uuid references cylinders(id) on delete set null,
  cylinder_serial text,
  start_pressure_bar int,
  end_pressure_bar int,
  liters_filled numeric(10,2),
  nitrox_o2_percent numeric(5,2),
  price numeric(10,2),
  cost_estimate numeric(10,2),
  performed_by uuid references auth.users(id) on delete set null,
  notes text,
  constraint check_nitrox_o2 check (fill_type != 'nitrox' or nitrox_o2_percent is not null)
);
create index if not exists idx_fill_logs_dc_date on fill_logs(dive_center_id, filled_at desc);

-- 5. Boat Extensions (Rules/Logs/Fuel)
-- Using 'fleet' table for boats
create table if not exists boat_maintenance_rules (
  id uuid primary key default gen_random_uuid(),
  dive_center_id uuid not null references dive_centers(id) on delete cascade,
  boat_id uuid not null references fleet(id) on delete cascade,
  rule_type text not null check (rule_type in ('hours','days')),
  interval_value int not null,
  task_name text not null,
  vendor text,
  estimated_cost numeric(10,2),
  active boolean not null default true,
  created_at timestamptz default now()
);

create table if not exists boat_maintenance_logs (
  id uuid primary key default gen_random_uuid(),
  dive_center_id uuid not null references dive_centers(id) on delete cascade,
  boat_id uuid not null references fleet(id) on delete cascade,
  rule_id uuid references boat_maintenance_rules(id) on delete set null,
  performed_at date not null,
  engine_hours_at_service numeric(10,1),
  task_name text not null,
  vendor text,
  cost numeric(10,2),
  notes text,
  attachment_paths text[],
  performed_by uuid references auth.users(id) on delete set null,
  created_at timestamptz default now()
);
create index if not exists idx_boat_logs_boat_date on boat_maintenance_logs(boat_id, performed_at desc);

create table if not exists boat_fuel_logs (
  id uuid primary key default gen_random_uuid(),
  dive_center_id uuid not null references dive_centers(id) on delete cascade,
  boat_id uuid not null references fleet(id) on delete cascade,
  fueled_at date not null,
  liters numeric(10,2) not null,
  cost numeric(10,2),
  supplier text,
  engine_hours_at_fuel numeric(10,1),
  notes text,
  created_at timestamptz default now()
);
create index if not exists idx_boat_fuel_boat_date on boat_fuel_logs(boat_id, fueled_at desc);

-- RLS Policies
alter table compressors enable row level security;
alter table compressor_maintenance_rules enable row level security;
alter table compressor_maintenance_logs enable row level security;
alter table cylinders enable row level security;
alter table fill_logs enable row level security;
alter table boat_maintenance_rules enable row level security;
alter table boat_maintenance_logs enable row level security;
alter table boat_fuel_logs enable row level security;

-- Policies (safe creation)
do $$
begin
  if not exists (select 1 from pg_policies where policyname = 'Tenant Access Compressors') then
    create policy "Tenant Access Compressors" on compressors for all using (dive_center_id = get_my_dive_center_id() or is_platform_admin());
  end if;
  if not exists (select 1 from pg_policies where policyname = 'Tenant Access Comp Rules') then
    create policy "Tenant Access Comp Rules" on compressor_maintenance_rules for all using (dive_center_id = get_my_dive_center_id() or is_platform_admin());
  end if;
  if not exists (select 1 from pg_policies where policyname = 'Tenant Access Comp Logs') then
    create policy "Tenant Access Comp Logs" on compressor_maintenance_logs for all using (dive_center_id = get_my_dive_center_id() or is_platform_admin());
  end if;
  if not exists (select 1 from pg_policies where policyname = 'Tenant Access Cylinders') then
    create policy "Tenant Access Cylinders" on cylinders for all using (dive_center_id = get_my_dive_center_id() or is_platform_admin());
  end if;
  if not exists (select 1 from pg_policies where policyname = 'Tenant Access Fill Logs') then
    create policy "Tenant Access Fill Logs" on fill_logs for all using (dive_center_id = get_my_dive_center_id() or is_platform_admin());
  end if;
  if not exists (select 1 from pg_policies where policyname = 'Tenant Access Boat Rules') then
    create policy "Tenant Access Boat Rules" on boat_maintenance_rules for all using (dive_center_id = get_my_dive_center_id() or is_platform_admin());
  end if;
  if not exists (select 1 from pg_policies where policyname = 'Tenant Access Boat Logs') then
    create policy "Tenant Access Boat Logs" on boat_maintenance_logs for all using (dive_center_id = get_my_dive_center_id() or is_platform_admin());
  end if;
  if not exists (select 1 from pg_policies where policyname = 'Tenant Access Fuel Logs') then
    create policy "Tenant Access Fuel Logs" on boat_fuel_logs for all using (dive_center_id = get_my_dive_center_id() or is_platform_admin());
  end if;
end $$;

-- View: Maintenance Due
create or replace view view_maintenance_due as
with last_comp_log as (
  select distinct on (rule_id) *
  from compressor_maintenance_logs
  order by rule_id, performed_at desc
),
comp_calc as (
  select
    c.dive_center_id,
    'compressor'::text as asset_type,
    c.id as asset_id,
    c.name as asset_name,
    r.task_name,
    r.rule_type,
    r.interval_value,
    l.performed_at as last_performed_date,
    l.running_hours_at_service as last_performed_hours,
    c.running_hours as current_hours,
    case
      when r.rule_type = 'days' then coalesce(l.performed_at, c.install_date, c.created_at::date) + (r.interval_value || ' days')::interval
      else null
    end as due_date,
    case
      when r.rule_type = 'hours' then coalesce(l.running_hours_at_service, 0) + r.interval_value
      else null
    end as due_at_hours
  from compressor_maintenance_rules r
  join compressors c on r.compressor_id = c.id
  left join last_comp_log l on r.id = l.rule_id
  where r.active = true and c.status = 'active'
),
last_boat_log as (
  select distinct on (rule_id) *
  from boat_maintenance_logs
  order by rule_id, performed_at desc
),
boat_calc as (
  select
    b.dive_center_id,
    'boat'::text as asset_type,
    b.id as asset_id,
    b.name as asset_name,
    r.task_name,
    r.rule_type,
    r.interval_value,
    l.performed_at as last_performed_date,
    l.engine_hours_at_service as last_performed_hours,
    b.engine_hours as current_hours,
    case
      when r.rule_type = 'days' then coalesce(l.performed_at, b.created_at::date) + (r.interval_value || ' days')::interval
      else null
    end as due_date,
    case
      when r.rule_type = 'hours' then coalesce(l.engine_hours_at_service, 0) + r.interval_value
      else null
    end as due_at_hours
  from boat_maintenance_rules r
  join fleet b on r.boat_id = b.id
  left join last_boat_log l on r.id = l.rule_id
  where r.active = true and b.active = true
),
cylinder_vip as (
  select
    dive_center_id,
    'cylinder_vip'::text as asset_type,
    id as asset_id,
    serial_number as asset_name,
    'VIP Inspection' as task_name,
    'days' as rule_type,
    365 as interval_value,
    vip_last_date as last_performed_date,
    null::numeric as last_performed_hours,
    null::numeric as current_hours,
    vip_next_due as due_date,
    null::numeric as due_at_hours
  from cylinders
  where status = 'active' and vip_next_due is not null
),
cylinder_hydro as (
  select
    dive_center_id,
    'cylinder_hydro'::text as asset_type,
    id as asset_id,
    serial_number as asset_name,
    'Hydro Test' as task_name,
    'days' as rule_type,
    1825 as interval_value,
    hydro_last_date as last_performed_date,
    null::numeric as last_performed_hours,
    null::numeric as current_hours,
    hydro_next_due as due_date,
    null::numeric as due_at_hours
  from cylinders
  where status = 'active' and hydro_next_due is not null
)
select *,
  case
    when due_date is not null and due_date < now() then 'overdue'
    when due_at_hours is not null and current_hours >= due_at_hours then 'overdue'
    when due_date is not null and due_date <= (now() + interval '7 days') then 'due_7_days'
    when due_at_hours is not null and (due_at_hours - current_hours) < 20 then 'due_soon'
    else 'ok'
  end as severity
from (
  select * from comp_calc
  union all
  select * from boat_calc
  union all
  select * from cylinder_vip
  union all
  select * from cylinder_hydro
) as combined;
