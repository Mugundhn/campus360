-- Phase 2: card-based gate attendance, bus Tap & Go boardings and live vehicle GPS.
-- Plugs into record_tap() from the smart-cards migration.

-- ----------------------------------------------------------------- settings
create table campus_settings (
  key         varchar(40) primary key,
  value       text not null,
  updated_at  timestamptz not null default now()
);
create trigger set_updated_at before update on campus_settings for each row execute function set_updated_at();
insert into campus_settings (key, value) values ('timezone', 'Asia/Kolkata'), ('late_after', '09:15');

create or replace function public.campus_tz() returns text language sql stable security definer set search_path = public as
$$ select coalesce((select value from campus_settings where key = 'timezone'), 'UTC') $$;
create or replace function public.campus_late_after() returns time language sql stable security definer set search_path = public as
$$ select coalesce((select value from campus_settings where key = 'late_after')::time, time '09:15') $$;
create or replace function public.campus_day_start() returns timestamptz language sql stable security definer set search_path = public as
$$ select date_trunc('day', now() at time zone campus_tz()) at time zone campus_tz() $$;

-- ---------------------------------------------------- readers get a vehicle
alter table readers add column created_by uuid references profiles(id);
alter table readers add column vehicle_id bigint references transport_vehicles(id) on delete set null;
-- not valid: existing rows are left alone, every new or edited Bus reader must name its vehicle
alter table readers add constraint bus_reader_needs_vehicle check (kind <> 'Bus' or vehicle_id is not null) not valid;

drop function if exists public.create_reader(text, text, text);
create or replace function public.create_reader(p_name text, p_kind text, p_location text, p_vehicle bigint default null) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare k text;
begin
  if current_role_name() <> 'Admin' then raise exception 'Only an admin can register readers'; end if;
  if p_kind = 'Bus' and p_vehicle is null then raise exception 'Choose the vehicle this bus reader is fitted in'; end if;
  k := 'rk_' || encode(gen_random_bytes(24), 'hex');
  insert into readers (name, kind, location, vehicle_id, api_key_hash, created_by)
    values (trim(p_name), p_kind, nullif(trim(p_location), ''), case when p_kind = 'Bus' then p_vehicle end, hash_key(k), auth.uid());
  return k;
end $$;
revoke execute on function public.create_reader(text, text, text, bigint) from public, anon;
grant execute on function public.create_reader(text, text, text, bigint) to authenticated;

-- ------------------------------------------------------------- tap results
alter table tap_events drop constraint tap_events_result_check;
alter table tap_events add constraint tap_events_result_check
  check (result in ('Accepted','Blocked','Unknown card','Inactive student','Wrong bus','Not a rider'));

-- ----------------------------------------------------------------- boardings
create table transport_boardings (
  id          bigint generated always as identity primary key,
  student_id  bigint not null references students(id) on delete cascade,
  vehicle_id  bigint not null references transport_vehicles(id) on delete cascade,
  route_id    bigint references transport_routes(id) on delete set null,
  reader_id   bigint references readers(id) on delete set null,
  event       varchar(10) not null check (event in ('Boarded','Alighted')),
  tapped_at   timestamptz not null default now()
);
create index on transport_boardings (student_id, tapped_at desc);
create index on transport_boardings (vehicle_id, tapped_at desc);

create table vehicle_positions (
  id           bigint generated always as identity primary key,
  vehicle_id   bigint not null references transport_vehicles(id) on delete cascade,
  lat          numeric(9,6) not null check (lat between -90 and 90),
  lng          numeric(9,6) not null check (lng between -180 and 180),
  speed_kmh    numeric(5,1) check (speed_kmh is null or speed_kmh >= 0),
  recorded_at  timestamptz not null default now()
);
create index on vehicle_positions (vehicle_id, recorded_at desc);

-- latest fix per vehicle, and how many students are on each bus right now
create view vehicle_latest with (security_invoker = true) as
  select distinct on (vehicle_id) vehicle_id, lat, lng, speed_kmh, recorded_at
  from vehicle_positions order by vehicle_id, recorded_at desc;

create view vehicle_onboard with (security_invoker = true) as
  select vehicle_id, count(*)::int as onboard from (
    select distinct on (student_id, vehicle_id) student_id, vehicle_id, event
    from transport_boardings where tapped_at >= campus_day_start()
    order by student_id, vehicle_id, tapped_at desc) x
  where event = 'Boarded' group by vehicle_id;

-- ------------------------------------------------------------ tap handlers
create or replace function public.family_alert(p_student bigint, p_title text, p_body text) returns void
language plpgsql security definer set search_path = public as $$
declare u uuid;
begin
  for u in select family_user_ids(p_student) loop
    insert into notifications (user_id, type, title, body, student_id) values (u, 'General', p_title, p_body, p_student);
  end loop;
end $$;
revoke execute on function public.family_alert(bigint, text, text) from public, anon, authenticated;

-- Gate: the first accepted tap of the day marks Present (or Late after the cutoff).
create or replace function public.handle_gate_tap(r readers, s students, at_ timestamptz) returns text
language plpgsql security definer set search_path = public as $$
declare loc timestamp := at_ at time zone campus_tz(); st attendance_status; a attendance%rowtype; marker uuid;
begin
  st := case when loc::time > campus_late_after() then 'Late' else 'Present' end;
  marker := coalesce(r.created_by, (select id from profiles where role = 'Admin' and is_active order by created_at limit 1));
  select * into a from attendance where student_id = s.id and date = loc::date;
  if not found then
    insert into attendance (student_id, date, status, remarks, marked_by, marked_at)
      values (s.id, loc::date, st, 'Card tap at ' || r.name || ' ' || to_char(loc, 'HH24:MI'), marker, at_);
  elsif a.status = 'Absent' then
    update attendance set status = st, remarks = 'Card tap at ' || r.name || ' ' || to_char(loc, 'HH24:MI'), marked_at = at_ where id = a.id;
  else
    return 'Already marked ' || lower(a.status::text);
  end if;
  perform family_alert(s.id, s.name || ' reached school', 'Entered at ' || to_char(loc, 'HH24:MI') || case when st = 'Late' then ' (marked late).' else '.' end);
  return case when st = 'Late' then 'Marked late' else 'Marked present' end;
end $$;

-- Bus: toggles Boarded / Alighted, rejects students who are not on this bus's route.
create or replace function public.handle_bus_tap(r readers, s students, at_ timestamptz, out res text, out msg text) returns record
language plpgsql security definer set search_path = public as $$
declare a transport_assignments%rowtype; rt transport_routes%rowtype; v transport_vehicles%rowtype; last_ev text; ev text; loc timestamp := at_ at time zone campus_tz();
begin
  select * into v from transport_vehicles where id = r.vehicle_id;
  select * into a from transport_assignments where student_id = s.id and to_date is null;
  if not found then
    res := 'Not a rider'; msg := 'No bus assigned';
    perform family_alert(s.id, 'Bus alert: ' || s.name, 'Tapped on bus ' || v.reg_no || ' at ' || to_char(loc, 'HH24:MI') || ' but has no school bus assigned.');
    return;
  end if;
  select * into rt from transport_routes where id = a.route_id;
  if rt.vehicle_id is distinct from r.vehicle_id then
    res := 'Wrong bus'; msg := 'This is not your bus';
    perform family_alert(s.id, 'Bus alert: ' || s.name, 'Tapped on bus ' || v.reg_no || ' at ' || to_char(loc, 'HH24:MI') || ', which is not on route ' || rt.name || '.');
    return;
  end if;
  select event into last_ev from transport_boardings
    where student_id = s.id and vehicle_id = r.vehicle_id and tapped_at >= campus_day_start() order by tapped_at desc limit 1;
  ev := case when last_ev = 'Boarded' then 'Alighted' else 'Boarded' end;
  insert into transport_boardings (student_id, vehicle_id, route_id, reader_id, event, tapped_at) values (s.id, r.vehicle_id, rt.id, r.id, ev, at_);
  perform family_alert(s.id, case when ev = 'Boarded' then s.name || ' boarded the bus' else s.name || ' got off the bus' end,
    rt.name || ' · ' || v.reg_no || ' at ' || to_char(loc, 'HH24:MI') || '.');
  res := 'Accepted'; msg := case when ev = 'Boarded' then 'Boarded, ' else 'Got off, ' end || split_part(s.name, ' ', 1);
end $$;
revoke execute on function public.handle_gate_tap(readers, students, timestamptz), public.handle_bus_tap(readers, students, timestamptz)
  from public, anon, authenticated;

-- record_tap v2: same checks as before, then hands accepted taps to the handler for the reader kind.
create or replace function public.record_tap(p_reader bigint, p_uid text, p_at timestamptz) returns jsonb
language plpgsql security definer set search_path = public as $$
declare r readers%rowtype; c cards%rowtype; s students%rowtype; res text; msg text; at_ timestamptz; eid bigint; prev text; uid_ text := upper(trim(p_uid)); h record;
begin
  select * into r from readers where id = p_reader;
  if not found or not r.is_active then return jsonb_build_object('result', 'Reader inactive', 'ok', false, 'message', 'This reader is switched off'); end if;
  at_ := case when p_at is not null and p_at <= now() and p_at > now() - interval '24 hours' then p_at else now() end;
  select result into prev from tap_events where reader_id = r.id and card_uid = uid_ and tapped_at > at_ - interval '3 seconds' and tapped_at <= at_ + interval '3 seconds' order by id desc limit 1;
  if found then
    return jsonb_build_object('result', 'Duplicate', 'ok', prev = 'Accepted', 'message', case when prev = 'Accepted' then 'Already recorded' else 'Card was rejected a moment ago: ' || lower(prev) end);
  end if;
  select * into c from cards where uid = uid_;
  if not found then
    res := 'Unknown card'; msg := 'Card not recognised';
  else
    select * into s from students where id = c.student_id;
    if c.status <> 'Active' then res := 'Blocked'; msg := 'Card is ' || lower(c.status);
    elsif not s.is_active then res := 'Inactive student'; msg := 'Student is not active';
    else
      res := 'Accepted'; msg := 'Welcome, ' || split_part(s.name, ' ', 1);
      if r.kind = 'Gate' then msg := handle_gate_tap(r, s, at_) || ', ' || split_part(s.name, ' ', 1);
      elsif r.kind = 'Bus' then select * into h from handle_bus_tap(r, s, at_); res := h.res; msg := h.msg;
      end if;
    end if;
  end if;
  insert into tap_events (reader_id, card_uid, card_id, student_id, tapped_at, result)
    values (r.id, uid_, c.id, c.student_id, at_, res) on conflict do nothing returning id into eid;
  update readers set last_seen_at = now() where id = r.id;
  return jsonb_build_object('result', res, 'ok', res = 'Accepted', 'message', msg, 'event_id', eid, 'kind', r.kind);
end $$;
revoke execute on function public.record_tap(bigint, text, timestamptz) from public, anon, authenticated;

-- ---------------------------------------------------------------------- GPS
-- A bus reader (or the driver's device holding its key) reports where the vehicle is.
create or replace function public.report_position(p_reader_key text, p_lat numeric, p_lng numeric, p_speed numeric default null) returns void
language plpgsql security definer set search_path = public, extensions as $$
declare r readers%rowtype;
begin
  select * into r from readers where api_key_hash = hash_key(coalesce(p_reader_key, ''));
  if not found then raise exception 'Invalid reader key'; end if;
  if not r.is_active or r.vehicle_id is null then raise exception 'This reader cannot report a position'; end if;
  insert into vehicle_positions (vehicle_id, lat, lng, speed_kmh) values (r.vehicle_id, p_lat, p_lng, p_speed);
  update readers set last_seen_at = now() where id = r.id;
end $$;
grant execute on function public.report_position(text, numeric, numeric, numeric) to anon, authenticated;

create or replace function public.simulate_position(p_vehicle bigint, p_lat numeric, p_lng numeric, p_speed numeric default null) returns void
language plpgsql security definer set search_path = public as $$
begin
  if current_role_name() <> 'Admin' then raise exception 'Only an admin can simulate positions'; end if;
  insert into vehicle_positions (vehicle_id, lat, lng, speed_kmh) values (p_vehicle, p_lat, p_lng, p_speed);
end $$;
revoke execute on function public.simulate_position(bigint, numeric, numeric, numeric) from public, anon;
grant execute on function public.simulate_position(bigint, numeric, numeric, numeric) to authenticated;

-- Keep only recent history (run from a scheduled job).
create or replace function public.prune_positions(p_days int default 7) returns int
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if current_role_name() <> 'Admin' then raise exception 'Only an admin can prune positions'; end if;
  delete from vehicle_positions where recorded_at < now() - make_interval(days => greatest(p_days, 1));
  get diagnostics n = row_count; return n;
end $$;
revoke execute on function public.prune_positions(int) from public, anon;
grant execute on function public.prune_positions(int) to authenticated;

-- ------------------------------------------------------------- RLS + grants
alter table campus_settings enable row level security;
alter table transport_boardings enable row level security;
alter table vehicle_positions enable row level security;
grant select, insert, update, delete on campus_settings, transport_boardings, vehicle_positions to authenticated;
grant select on vehicle_latest, vehicle_onboard to authenticated;
revoke insert, update, delete on transport_boardings, vehicle_positions from authenticated;

create policy "read settings" on campus_settings for select using (auth.uid() is not null);
create policy "admin write settings" on campus_settings for all using (current_role_name() = 'Admin') with check (current_role_name() = 'Admin');
create policy "read boardings" on transport_boardings for select using (current_role_name() in ('Admin','Teacher') or card_can_see(student_id));
create policy "read positions" on vehicle_positions for select using (
  current_role_name() in ('Admin','Teacher')
  or exists (select 1 from transport_assignments a join transport_routes r on r.id = a.route_id
             where r.vehicle_id = vehicle_positions.vehicle_id and a.to_date is null));

-- readers: expose and allow editing the new vehicle column
grant select (vehicle_id) on readers to authenticated;
grant update (vehicle_id) on readers to authenticated;
