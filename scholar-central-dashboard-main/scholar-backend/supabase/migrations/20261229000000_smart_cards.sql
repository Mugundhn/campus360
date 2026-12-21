-- Phase 1: Smart Card foundation. One card per student, a registry of readers
-- (gate / bus / canteen / library / merchant) and a single tap-ingest function that
-- every reader calls. Later phases only add handlers per reader kind.

create table cards (
  id          bigint generated always as identity primary key,
  student_id  bigint not null references students(id) on delete cascade,
  uid         varchar(32) not null unique check (uid ~ '^[0-9A-F]{4,32}$'),
  status      varchar(10) not null default 'Active' check (status in ('Active','Blocked','Lost','Retired')),
  issued_at   timestamptz not null default now(),
  issued_by   uuid references profiles(id),
  note        text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create unique index one_active_card_per_student on cards (student_id) where status = 'Active';
create index on cards (student_id);
create trigger set_updated_at before update on cards for each row execute function set_updated_at();

create table readers (
  id            bigint generated always as identity primary key,
  name          varchar(100) not null unique,
  kind          varchar(10) not null check (kind in ('Gate','Bus','Canteen','Library','Merchant')),
  location      varchar(120),
  api_key_hash  text not null,
  is_active     boolean not null default true,
  last_seen_at  timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create trigger set_updated_at before update on readers for each row execute function set_updated_at();

create table tap_events (
  id         bigint generated always as identity primary key,
  reader_id  bigint references readers(id) on delete set null,
  card_uid   varchar(32) not null,
  card_id    bigint references cards(id) on delete set null,
  student_id bigint references students(id) on delete set null,
  tapped_at  timestamptz not null default now(),
  result     varchar(20) not null check (result in ('Accepted','Blocked','Unknown card','Inactive student')),
  created_at timestamptz not null default now(),
  unique (reader_id, card_uid, tapped_at)
);
create index on tap_events (student_id, tapped_at desc);
create index on tap_events (reader_id, tapped_at desc);
create index on tap_events (tapped_at desc);

-- ------------------------------------------------------------------ helpers
create or replace function public.card_can_see(sid bigint) returns boolean
language sql stable security definer set search_path = public as $$
  select current_role_name() = 'Admin' or exists (
    select 1 from students s where s.id = sid and (s.user_id = auth.uid()
      or exists (select 1 from parent_students ps where ps.student_id = s.id and ps.parent_id = auth.uid())))
$$;

create or replace function public.hash_key(k text) returns text
language sql immutable set search_path = public, extensions as $$ select encode(digest(k, 'sha256'), 'hex') $$;

-- ------------------------------------------------------------- card alerts
create or replace function public.notify_card() returns trigger
language plpgsql security definer set search_path = public as $$
declare u uuid; t text; b text;
begin
  if tg_op = 'INSERT' then
    t := 'Smart card issued'; b := 'A Campus360 card (…' || right(new.uid, 4) || ') was issued.';
  elsif old.status = 'Active' and new.status <> 'Active' then
    t := 'Smart card ' || lower(new.status); b := 'The card ending ' || right(new.uid, 4) || ' is now ' || lower(new.status) || ' and will not work at any reader.';
  elsif old.status <> 'Active' and new.status = 'Active' then
    t := 'Smart card re-activated'; b := 'The card ending ' || right(new.uid, 4) || ' works again.';
  else
    return new;
  end if;
  for u in select family_user_ids(new.student_id) loop
    insert into notifications (user_id, type, title, body, student_id) values (u, 'General', t, b, new.student_id);
  end loop;
  return new;
end $$;
create trigger card_alert after insert or update on cards for each row execute function notify_card();

-- ----------------------------------------------------------- card actions
-- Admin: swap a lost/damaged card for a new one in a single step.
create or replace function public.replace_card(p_card bigint, p_new_uid text, p_old_status text default 'Lost') returns bigint
language plpgsql security definer set search_path = public as $$
declare c cards%rowtype; nid bigint;
begin
  if current_role_name() <> 'Admin' then raise exception 'Only an admin can replace a card'; end if;
  if p_old_status not in ('Lost','Retired','Blocked') then raise exception 'Invalid status for the old card'; end if;
  select * into c from cards where id = p_card for update;
  if not found then raise exception 'Card not found'; end if;
  update cards set status = p_old_status where id = c.id;
  insert into cards (student_id, uid, issued_by) values (c.student_id, upper(trim(p_new_uid)), auth.uid()) returning id into nid;
  return nid;
end $$;

-- Student or parent: block a card at once (lost / stolen). Only an admin can re-activate.
create or replace function public.block_my_card(p_card bigint) returns void
language plpgsql security definer set search_path = public as $$
declare c cards%rowtype;
begin
  select * into c from cards where id = p_card for update;
  if not found or not card_can_see(c.student_id) then raise exception 'Card not found'; end if;
  if c.status <> 'Active' then raise exception 'This card is already %', lower(c.status); end if;
  update cards set status = 'Blocked', note = coalesce(note || ' | ', '') || 'Blocked by family' where id = c.id;
end $$;

-- ---------------------------------------------------------------- readers
-- The plain key is returned once and never stored.
create or replace function public.create_reader(p_name text, p_kind text, p_location text) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare k text;
begin
  if current_role_name() <> 'Admin' then raise exception 'Only an admin can register readers'; end if;
  k := 'rk_' || encode(gen_random_bytes(24), 'hex');
  insert into readers (name, kind, location, api_key_hash) values (trim(p_name), p_kind, nullif(trim(p_location), ''), hash_key(k));
  return k;
end $$;

create or replace function public.rotate_reader_key(p_reader bigint) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare k text;
begin
  if current_role_name() <> 'Admin' then raise exception 'Only an admin can rotate reader keys'; end if;
  k := 'rk_' || encode(gen_random_bytes(24), 'hex');
  update readers set api_key_hash = hash_key(k) where id = p_reader;
  if not found then raise exception 'Reader not found'; end if;
  return k;
end $$;

-- --------------------------------------------------------------- tap ingest
-- Core: resolve the card, check it, log the tap. Future phases hook per-kind
-- handlers (attendance, boarding, wallet spend, library) in here.
create or replace function public.record_tap(p_reader bigint, p_uid text, p_at timestamptz) returns jsonb
language plpgsql security definer set search_path = public as $$
declare r readers%rowtype; c cards%rowtype; s students%rowtype; res text; msg text; at_ timestamptz; eid bigint; uid_ text := upper(trim(p_uid)); prev text;
begin
  select * into r from readers where id = p_reader;
  if not found or not r.is_active then return jsonb_build_object('result', 'Reader inactive', 'ok', false, 'message', 'This reader is switched off'); end if;
  -- offline readers may send the real tap time; never trust the future or old data
  at_ := case when p_at is not null and p_at <= now() and p_at > now() - interval '24 hours' then p_at else now() end;
  -- a second tap of the same card on the same reader within 3 seconds is a double-tap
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
    else res := 'Accepted'; msg := 'Welcome, ' || split_part(s.name, ' ', 1);
    end if;
  end if;
  insert into tap_events (reader_id, card_uid, card_id, student_id, tapped_at, result)
    values (r.id, uid_, c.id, c.student_id, at_, res) on conflict do nothing returning id into eid;
  update readers set last_seen_at = now() where id = r.id;
  return jsonb_build_object('result', res, 'ok', res = 'Accepted', 'message', msg, 'event_id', eid, 'kind', r.kind);
end $$;

-- Called by hardware with the reader key (no user sign-in).
create or replace function public.process_tap(p_reader_key text, p_card_uid text, p_tapped_at timestamptz default null) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare rid bigint;
begin
  select id into rid from readers where api_key_hash = hash_key(coalesce(p_reader_key, ''));
  if rid is null then raise exception 'Invalid reader key'; end if;
  return record_tap(rid, p_card_uid, p_tapped_at);
end $$;

-- Admin test console: act as any reader without hardware.
create or replace function public.simulate_tap(p_reader bigint, p_card_uid text) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if current_role_name() <> 'Admin' then raise exception 'Only an admin can simulate taps'; end if;
  return record_tap(p_reader, p_card_uid, null);
end $$;

revoke execute on function public.record_tap(bigint, text, timestamptz) from public, anon, authenticated;
revoke execute on function public.replace_card(bigint, text, text), public.block_my_card(bigint),
  public.create_reader(text, text, text), public.rotate_reader_key(bigint), public.simulate_tap(bigint, text) from public, anon;
grant execute on function public.replace_card(bigint, text, text), public.block_my_card(bigint),
  public.create_reader(text, text, text), public.rotate_reader_key(bigint), public.simulate_tap(bigint, text) to authenticated;
grant execute on function public.process_tap(text, text, timestamptz) to anon, authenticated;

-- ------------------------------------------------------------------- RLS
alter table cards enable row level security;
alter table readers enable row level security;
alter table tap_events enable row level security;

grant select, insert, update, delete on cards, readers, tap_events to authenticated;
-- taps are written only by record_tap; the key hash is never readable by clients
revoke insert, update, delete on tap_events from authenticated;
revoke insert on readers from authenticated;
revoke select on readers from authenticated;
grant select (id, name, kind, location, is_active, last_seen_at, created_at, updated_at) on readers to authenticated;
revoke update on readers from authenticated;
grant update (name, kind, location, is_active) on readers to authenticated;

create policy "read cards" on cards for select using (card_can_see(student_id));
create policy "admin write cards" on cards for all using (current_role_name() = 'Admin') with check (current_role_name() = 'Admin');
create policy "admin read readers" on readers for select using (current_role_name() = 'Admin');
create policy "admin write readers" on readers for all using (current_role_name() = 'Admin') with check (current_role_name() = 'Admin');
create policy "read taps" on tap_events for select using (card_can_see(student_id));

-- ----------------------------------------------------------- demo cards
insert into cards (student_id, uid)
select id, upper(to_hex(1000000 + id * 7919)) || '0A' from students order by id limit 3;
