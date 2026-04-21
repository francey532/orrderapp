-- ============================================================
-- Seed data — run AFTER schema.sql
-- ============================================================

-- App settings (one row only)
insert into app_settings (
  weekly_hairdresser_day,
  default_start_time,
  default_finish_time,
  allowed_durations,
  privacy_display_mode
) values (
  3,            -- Wednesday
  '10:00',
  '16:00',
  '{15,30,45,60}',
  'display_name'
) on conflict do nothing;

-- Recurring lunch break (every Wednesday)
insert into blocked_times (day_of_week, start_time, end_time, label)
values (3, '12:30', '13:00', 'Lunch break')
on conflict do nothing;

-- Residents
insert into residents (full_name, display_name, room_number, notes, support_notes, is_active) values
  ('Margaret Wilson',  'Margaret W',  '12', 'Prefers mornings. Likes to chat.',             null,                             true),
  ('John Goodwin',     'John G',      '5',  'Long-term resident. Has a trim every 4 weeks.', 'Walks with a frame, needs time.', true),
  ('Sheila Patterson', 'Sheila P',    '8',  'Perm every 6 weeks.',                           null,                             true),
  ('Dorothy Clarke',   'Dorothy C',  '14', 'Wash and set preferred.',                       'Wheelchair user.',               true),
  ('Robert Hughes',    'Robert H',   '3',  'Beard trim monthly.',                           null,                             true),
  ('Eileen Morris',    'Eileen M',   '21', 'Colour touch-up occasionally.',                 null,                             true),
  ('George Turner',    'George T',   '9',  null,                                            null,                             true),
  ('Betty Andrews',    'Betty A',    '17', 'Very particular about her style.',              null,                             true)
on conflict do nothing;

-- Sample bookings for the next Wednesday
-- We'll use a DO block to dynamically calculate the date
do $$
declare
  next_wed date;
  margaret_id uuid;
  john_id     uuid;
  sheila_id   uuid;
  dorothy_id  uuid;
  robert_id   uuid;
begin
  -- Find next Wednesday (day 3)
  next_wed := current_date + ((3 - extract(dow from current_date)::int + 7) % 7);
  if next_wed = current_date then
    next_wed := next_wed + 7;
  end if;

  select id into margaret_id from residents where full_name = 'Margaret Wilson' limit 1;
  select id into john_id     from residents where full_name = 'John Goodwin'    limit 1;
  select id into sheila_id   from residents where full_name = 'Sheila Patterson' limit 1;
  select id into dorothy_id  from residents where full_name = 'Dorothy Clarke'  limit 1;
  select id into robert_id   from residents where full_name = 'Robert Hughes'   limit 1;

  insert into bookings (resident_id, booking_date, start_time, end_time, duration_minutes, service_type, notes, status)
  values
    (margaret_id, next_wed, '10:00', '10:30', 30, 'Wash and set',  'Prefers the sink near the window', 'scheduled'),
    (john_id,     next_wed, '10:30', '10:45', 15, 'Trim',          null,                               'scheduled'),
    (sheila_id,   next_wed, '11:00', '12:00', 60, 'Perm',          'Full perm — allow extra time',     'scheduled'),
    (dorothy_id,  next_wed, '13:00', '13:30', 30, 'Wash and set',  'Wheelchair access needed',         'scheduled'),
    (robert_id,   next_wed, '13:30', '13:45', 15, 'Beard trim',    null,                               'scheduled')
  on conflict do nothing;

end $$;
