-- Finishing touches: "approaching your stop" alerts, declined taps in the tap log, GPS history pruning,
-- realtime vehicle positions.

-- ------------------------------------------------------- stop coordinates
alter table transport_stops add column lat numeric(9,6) check (lat is null or lat between -90 and 90);
alter table transport_stops add column lng numeric(9,6) check (lng is null or lng between -180 and 180);

create table stop_alerts_sent (
  stop_id     bigint not null references transport_stops(id) on delete cascade,
  vehicle_id  bigint not null references transport_vehicles(id) on delete cascade,
  day         date not null,
  half        char(2) not null check (half in ('AM','PM')),
  primary key (stop_id, vehicle_id, day, half)
);
alter table stop_alerts_sent enable row level security; -- no policies: internal bookkeeping only
revoke all on stop_alerts_sent from authenticated;

create or replace function public.distance_m(lat1 numeric, lng1 numeric, lat2 numeric, lng2 numeric) returns double precision
language sql immutable as $$
  select 2 * 6371000 * asin(sqrt(
    power(sin(radians((lat2 - lat1)::float8) / 2), 2) +
    cos(radians(lat1::float8)) * cos(radians(lat2::float8)) * power(sin(radians((lng2 - lng1)::float8) / 2), 2)))
$$;

-- Once per stop per vehicle per morning/afternoon, tell the riders assigned to a stop that the bus is within 400 m.
create or replace function public.check_stop_arrivals(p_vehicle bigint, p_lat numeric, p_lng numeric) returns int
language plpgsql security definer set search_path = public as $$
declare st record; a record; loc timestamp := now() at time zone campus_tz(); h char(2) := case when extract(hour from now() at time zone campus_tz()) < 12 then 'AM' else 'PM' end; n int := 0; reg text;
begin
  select reg_no into reg from transport_vehicles where id = p_vehicle;
  for st in select s.* from transport_stops s join transport_routes r on r.id = s.route_id
            where r.vehicle_id = p_vehicle and s.lat is not null and s.lng is not null and distance_m(p_lat, p_lng, s.lat, s.lng) <= 400 loop
    insert into stop_alerts_sent (stop_id, vehicle_id, day, half) values (st.id, p_vehicle, loc::date, h) on conflict do nothing;
    if found then
      for a in select student_id from transport_assignments where stop_id = st.id and to_date is null loop
        perform family_alert(a.student_id, 'Bus approaching ' || st.name, 'Bus ' || reg || ' is about ' || (round(distance_m(p_lat, p_lng, st.lat, st.lng) / 50) * 50)::int || ' m from the stop.');
        n := n + 1;
      end loop;
    end if;
  end loop;
  return n;
end $$;
revoke execute on function public.check_stop_arrivals(bigint, numeric, numeric) from public, anon, authenticated;

create or replace function public.report_position(p_reader_key text, p_lat numeric, p_lng numeric, p_speed numeric default null) returns void
language plpgsql security definer set search_path = public, extensions as $$
declare r readers%rowtype;
begin
  select * into r from readers where api_key_hash = hash_key(coalesce(p_reader_key, ''));
  if not found then raise exception 'Invalid reader key'; end if;
  if not r.is_active or r.vehicle_id is null then raise exception 'This reader cannot report a position'; end if;
  insert into vehicle_positions (vehicle_id, lat, lng, speed_kmh) values (r.vehicle_id, p_lat, p_lng, p_speed);
  update readers set last_seen_at = now() where id = r.id;
  perform check_stop_arrivals(r.vehicle_id, p_lat, p_lng);
end $$;

create or replace function public.simulate_position(p_vehicle bigint, p_lat numeric, p_lng numeric, p_speed numeric default null) returns void
language plpgsql security definer set search_path = public as $$
begin
  if current_role_name() <> 'Admin' then raise exception 'Only an admin can simulate positions'; end if;
  insert into vehicle_positions (vehicle_id, lat, lng, speed_kmh) values (p_vehicle, p_lat, p_lng, p_speed);
  perform check_stop_arrivals(p_vehicle, p_lat, p_lng);
end $$;

-- the approaching-stop alert belongs with the other bus-boarding alerts
create or replace function public.alert_category(t notification_type, title text) returns text
language sql immutable as $$
  select case
    when t = 'Absence' then 'absence'
    when title like 'Smart card%' or title like 'Bus alert:%' then 'security'
    when title like '% reached school' then 'attendance'
    when title like '%boarded the bus' or title like '%got off the bus' or title like 'Transport%' or title like 'Bus approaching%' then 'transport'
    when title like 'Book%' then 'library'
    when title like '%spent at%' or title like 'Wallet%' or title like 'Low wallet%' or title like '%declined' or title like 'Refund%' or title like 'Canteen%' or title like 'Merchant%' then 'wallet'
    when title like 'New fee due%' or title like 'Payment received%' or title ilike 'fee %' or title ilike '%fee reminder%' or title ilike '%fee overdue%' then 'fees'
    when t = 'Marks' or title like 'New assignment%' or title like 'Assignment graded%' then 'academic'
    when t = 'Leave' then 'leave'
    when title like 'Hostel%' then 'hostel'
    when t = 'Notice' then 'notices'
    else 'other'
  end
$$;

-- ---------------------------------------------- declined taps in the tap log
alter table tap_events drop constraint tap_events_result_check;
alter table tap_events add constraint tap_events_result_check
  check (result in ('Accepted','Blocked','Unknown card','Inactive student','Wrong bus','Not a rider','Declined'));

-- Logs a declined canteen / merchant / library action against the card that was tapped.
create or replace function public.log_decline(p_reader bigint, p_uid text, p_res jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare c cards%rowtype; res text; uid_ text := upper(trim(coalesce(p_uid, '')));
begin
  if p_res is null or coalesce((p_res->>'ok')::boolean, false) or p_res->>'result' = 'Reader unavailable' or uid_ = '' then return; end if;
  select * into c from cards where uid = uid_;
  res := case when p_res->>'result' in ('Unknown card', 'Blocked', 'Inactive student') then p_res->>'result' else 'Declined' end;
  insert into tap_events (reader_id, card_uid, card_id, student_id, result) values (p_reader, uid_, c.id, c.student_id, res) on conflict do nothing;
end $$;
revoke execute on function public.log_decline(bigint, text, jsonb) from public, anon, authenticated;

create or replace function public.process_purchase(p_reader_key text, p_card_uid text, p_items jsonb, p_key text default null) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare rid bigint; r jsonb;
begin
  select id into rid from readers where api_key_hash = hash_key(coalesce(p_reader_key, ''));
  if rid is null then raise exception 'Invalid reader key'; end if;
  r := canteen_checkout(rid, p_card_uid, p_items, p_key, null); perform log_decline(rid, p_card_uid, r); return r;
end $$;
create or replace function public.pos_checkout(p_reader bigint, p_card_uid text, p_items jsonb, p_key text default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare r jsonb;
begin
  if current_role_name() <> 'Admin' then raise exception 'Only an admin can use the web POS'; end if;
  r := canteen_checkout(p_reader, p_card_uid, p_items, p_key, auth.uid()); perform log_decline(p_reader, p_card_uid, r); return r;
end $$;
create or replace function public.process_merchant_payment(p_reader_key text, p_card_uid text, p_amount numeric, p_key text default null) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare rid bigint; r jsonb;
begin
  select id into rid from readers where api_key_hash = hash_key(coalesce(p_reader_key, ''));
  if rid is null then raise exception 'Invalid reader key'; end if;
  r := merchant_charge(rid, p_card_uid, p_amount, p_key, null); perform log_decline(rid, p_card_uid, r); return r;
end $$;
create or replace function public.merchant_pos(p_reader bigint, p_card_uid text, p_amount numeric, p_key text default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare r jsonb;
begin
  if current_role_name() <> 'Admin' then raise exception 'Only an admin can use the web terminal'; end if;
  r := merchant_charge(p_reader, p_card_uid, p_amount, p_key, auth.uid()); perform log_decline(p_reader, p_card_uid, r); return r;
end $$;
create or replace function public.process_library(p_reader_key text, p_card_uid text, p_book text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare rid bigint; r jsonb;
begin
  select id into rid from readers where api_key_hash = hash_key(coalesce(p_reader_key, ''));
  if rid is null then raise exception 'Invalid reader key'; end if;
  r := library_scan(rid, p_card_uid, p_book); perform log_decline(rid, p_card_uid, r); return r;
end $$;
create or replace function public.library_desk(p_reader bigint, p_card_uid text, p_book text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare r jsonb;
begin
  if current_role_name() <> 'Admin' then raise exception 'Only an admin can use the library desk'; end if;
  r := library_scan(p_reader, p_card_uid, p_book); perform log_decline(p_reader, p_card_uid, r); return r;
end $$;

-- -------------------------------------------------- GPS history pruning job
create or replace function public.prune_positions_job() returns int
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  delete from vehicle_positions where recorded_at < now() - interval '7 days';
  get diagnostics n = row_count;
  delete from stop_alerts_sent where day < current_date - 7;
  return n;
end $$;
revoke execute on function public.prune_positions_job() from public, anon, authenticated;

-- Schedule nightly where pg_cron is enabled (Supabase: Database > Extensions > pg_cron). Otherwise call the job yourself.
do $$ begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.schedule('prune-vehicle-positions', '30 2 * * *', 'select public.prune_positions_job()');
  end if;
end $$;

-- ------------------------------------------------------------- realtime map
do $$ begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'vehicle_positions') then
    alter publication supabase_realtime add table public.vehicle_positions;
  end if;
end $$;
