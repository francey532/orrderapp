-- ============================================================
-- Care Home Hairdresser Booking App — Database Schema
-- Run this in the Supabase SQL editor to set up the schema
-- ============================================================

-- Enable UUID extension (already available on Supabase)
create extension if not exists "uuid-ossp";

-- ============================================================
-- RESIDENTS
-- ============================================================
create table if not exists residents (
  id            uuid primary key default uuid_generate_v4(),
  full_name     text not null,
  display_name  text not null,
  room_number   text not null,
  notes         text,
  support_notes text,
  is_active     boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- ============================================================
-- BOOKINGS
-- ============================================================
create table if not exists bookings (
  id               uuid primary key default uuid_generate_v4(),
  resident_id      uuid not null references residents(id) on delete cascade,
  booking_date     date not null,
  start_time       time not null,
  end_time         time not null,
  duration_minutes integer not null check (duration_minutes > 0),
  service_type     text,
  notes            text,
  status           text not null default 'scheduled'
                     check (status in ('scheduled', 'completed', 'cancelled')),
  created_by       uuid references auth.users(id),
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

-- Prevent overlapping active bookings on the same date
create unique index if not exists bookings_no_overlap
  on bookings (booking_date, start_time)
  where status != 'cancelled';

-- ============================================================
-- BLOCKED TIMES
-- ============================================================
create table if not exists blocked_times (
  id           uuid primary key default uuid_generate_v4(),
  -- null blocked_date = recurring weekly; set blocked_date for one-off
  blocked_date date,
  -- day_of_week for recurring blocks (0=Sun … 6=Sat)
  day_of_week  smallint check (day_of_week between 0 and 6),
  start_time   time not null,
  end_time     time not null,
  label        text not null default 'Break',
  created_at   timestamptz not null default now(),
  constraint blocked_times_date_or_day
    check (
      (blocked_date is not null and day_of_week is null) or
      (blocked_date is null     and day_of_week is not null)
    )
);

-- ============================================================
-- APP SETTINGS (single row)
-- ============================================================
create table if not exists app_settings (
  id                    uuid primary key default uuid_generate_v4(),
  -- 0=Sun, 1=Mon, 2=Tue, 3=Wed, 4=Thu, 5=Fri, 6=Sat
  weekly_hairdresser_day smallint not null default 3
                           check (weekly_hairdresser_day between 0 and 6),
  default_start_time    time not null default '10:00',
  default_finish_time   time not null default '16:00',
  allowed_durations     integer[] not null default '{15,30,45,60}',
  privacy_display_mode  text not null default 'display_name'
                          check (privacy_display_mode in ('display_name', 'full_name')),
  updated_at            timestamptz not null default now()
);

-- ============================================================
-- UPDATED_AT TRIGGERS
-- ============================================================
create or replace function set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists residents_updated_at on residents;
create trigger residents_updated_at
  before update on residents
  for each row execute function set_updated_at();

drop trigger if exists bookings_updated_at on bookings;
create trigger bookings_updated_at
  before update on bookings
  for each row execute function set_updated_at();

drop trigger if exists app_settings_updated_at on app_settings;
create trigger app_settings_updated_at
  before update on app_settings
  for each row execute function set_updated_at();

-- ============================================================
-- ROW LEVEL SECURITY
-- All tables are restricted to authenticated users only
-- ============================================================
alter table residents     enable row level security;
alter table bookings      enable row level security;
alter table blocked_times enable row level security;
alter table app_settings  enable row level security;

-- Residents: authenticated users can read and write
create policy "auth_read_residents"  on residents     for select using (auth.role() = 'authenticated');
create policy "auth_insert_residents" on residents    for insert with check (auth.role() = 'authenticated');
create policy "auth_update_residents" on residents    for update using (auth.role() = 'authenticated');

-- Bookings
create policy "auth_read_bookings"   on bookings      for select using (auth.role() = 'authenticated');
create policy "auth_insert_bookings" on bookings      for insert with check (auth.role() = 'authenticated');
create policy "auth_update_bookings" on bookings      for update using (auth.role() = 'authenticated');

-- Blocked times
create policy "auth_read_blocked"    on blocked_times for select using (auth.role() = 'authenticated');
create policy "auth_insert_blocked"  on blocked_times for insert with check (auth.role() = 'authenticated');
create policy "auth_update_blocked"  on blocked_times for update using (auth.role() = 'authenticated');
create policy "auth_delete_blocked"  on blocked_times for delete using (auth.role() = 'authenticated');

-- Settings
create policy "auth_read_settings"   on app_settings  for select using (auth.role() = 'authenticated');
create policy "auth_update_settings" on app_settings  for update using (auth.role() = 'authenticated');
create policy "auth_insert_settings" on app_settings  for insert with check (auth.role() = 'authenticated');
