-- Phase 5: nearby merchant network. Merchants take student-card payments from the wallet (with student
-- discounts), the school keeps a commission, and the office settles merchants in batches.

create table merchants (
  id           bigint generated always as identity primary key,
  name         varchar(100) not null unique,
  category     varchar(40) not null default 'Shop',
  address      varchar(200),
  description  text,
  is_active    boolean not null default true,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create trigger set_updated_at before update on merchants for each row execute function set_updated_at();

-- commercial terms are for the office only, never shown to students or parents
create table merchant_terms (
  merchant_id    bigint primary key references merchants(id) on delete cascade,
  commission_pct numeric(4,2) not null default 2 check (commission_pct between 0 and 30),
  contact_name   varchar(100),
  contact_phone  varchar(20),
  payout_note    text
);

create table merchant_offers (
  id            bigint generated always as identity primary key,
  merchant_id   bigint not null references merchants(id) on delete cascade,
  title         varchar(100) not null,
  discount_pct  numeric(4,1) not null check (discount_pct > 0 and discount_pct <= 50),
  starts_on     date not null default current_date,
  ends_on       date,
  is_active     boolean not null default true,
  check (ends_on is null or ends_on >= starts_on)
);
create index on merchant_offers (merchant_id);

alter table readers add column merchant_id bigint references merchants(id) on delete set null;
alter table readers add constraint merchant_reader_needs_merchant check (kind <> 'Merchant' or merchant_id is not null) not valid;
alter table wallets add column allow_merchants boolean not null default true;

drop function if exists public.create_reader(text, text, text, bigint);
create or replace function public.create_reader(p_name text, p_kind text, p_location text, p_vehicle bigint default null, p_merchant bigint default null) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare k text;
begin
  if current_role_name() <> 'Admin' then raise exception 'Only an admin can register readers'; end if;
  if p_kind = 'Bus' and p_vehicle is null then raise exception 'Choose the vehicle this bus reader is fitted in'; end if;
  if p_kind = 'Merchant' and p_merchant is null then raise exception 'Choose the merchant this terminal belongs to'; end if;
  k := 'rk_' || encode(gen_random_bytes(24), 'hex');
  insert into readers (name, kind, location, vehicle_id, merchant_id, api_key_hash, created_by)
    values (trim(p_name), p_kind, nullif(trim(p_location), ''), case when p_kind = 'Bus' then p_vehicle end, case when p_kind = 'Merchant' then p_merchant end, hash_key(k), auth.uid());
  return k;
end $$;
revoke execute on function public.create_reader(text, text, text, bigint, bigint) from public, anon;
grant execute on function public.create_reader(text, text, text, bigint, bigint) to authenticated;

create table merchant_settlements (
  id             bigint generated always as identity primary key,
  merchant_id    bigint not null references merchants(id) on delete cascade,
  period_end     timestamptz not null,
  txn_count      int not null check (txn_count > 0),
  gross_charged  numeric(12,2) not null,
  commission     numeric(12,2) not null,
  payout         numeric(12,2) not null,
  created_by     uuid references profiles(id),
  created_at     timestamptz not null default now()
);
create index on merchant_settlements (merchant_id, created_at desc);

create table merchant_txns (
  id               bigint generated always as identity primary key,
  merchant_id      bigint not null references merchants(id) on delete cascade,
  student_id       bigint not null references students(id) on delete cascade,
  reader_id        bigint references readers(id) on delete set null,
  gross            numeric(10,2) not null check (gross > 0),
  discount         numeric(10,2) not null default 0 check (discount >= 0),
  charged          numeric(10,2) not null check (charged > 0),
  commission       numeric(10,2) not null default 0,
  ledger_id        bigint references wallet_ledger(id),
  refunded         boolean not null default false,
  settlement_id    bigint references merchant_settlements(id),
  idempotency_key  varchar(64),
  created_at       timestamptz not null default now(),
  unique (reader_id, idempotency_key)
);
create index on merchant_txns (merchant_id, created_at desc);
create index on merchant_txns (student_id, created_at desc);

-- ------------------------------------------------------------ admin actions
create or replace function public.save_merchant(p_id bigint, p_name text, p_category text, p_address text, p_description text, p_active boolean,
  p_commission numeric, p_contact_name text, p_contact_phone text, p_payout_note text) returns bigint
language plpgsql security definer set search_path = public as $$
declare mid bigint;
begin
  if current_role_name() <> 'Admin' then raise exception 'Only an admin can manage merchants'; end if;
  if p_id is null then
    insert into merchants (name, category, address, description, is_active) values (trim(p_name), p_category, nullif(trim(p_address), ''), nullif(trim(p_description), ''), coalesce(p_active, true)) returning id into mid;
  else
    update merchants set name = trim(p_name), category = p_category, address = nullif(trim(p_address), ''), description = nullif(trim(p_description), ''), is_active = coalesce(p_active, is_active) where id = p_id returning id into mid;
    if mid is null then raise exception 'Merchant not found'; end if;
  end if;
  insert into merchant_terms (merchant_id, commission_pct, contact_name, contact_phone, payout_note)
    values (mid, coalesce(p_commission, 2), nullif(trim(p_contact_name), ''), nullif(trim(p_contact_phone), ''), nullif(trim(p_payout_note), ''))
    on conflict (merchant_id) do update set commission_pct = excluded.commission_pct, contact_name = excluded.contact_name, contact_phone = excluded.contact_phone, payout_note = excluded.payout_note;
  return mid;
end $$;

-- A parent (or admin) allows or blocks all merchant spending for a child.
create or replace function public.set_merchant_spending(p_student bigint, p_allowed boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not (current_role_name() = 'Admin' or exists (select 1 from parent_students where parent_id = auth.uid() and student_id = p_student)) then
    raise exception 'Only a parent or an admin can change this';
  end if;
  update wallets set allow_merchants = p_allowed where student_id = p_student;
  if not found then raise exception 'Wallet not found'; end if;
end $$;

-- Pay out everything unsettled up to now (refunded sales excluded) as one settlement.
create or replace function public.settle_merchant(p_merchant bigint) returns bigint
language plpgsql security definer set search_path = public as $$
declare sid bigint; n int; g numeric; cm numeric;
begin
  if current_role_name() <> 'Admin' then raise exception 'Only an admin can settle merchants'; end if;
  perform 1 from merchants where id = p_merchant for update;
  if not found then raise exception 'Merchant not found'; end if;
  select count(*), coalesce(sum(charged), 0), coalesce(sum(commission), 0) into n, g, cm
    from merchant_txns where merchant_id = p_merchant and settlement_id is null and not refunded;
  if n = 0 then raise exception 'Nothing to settle'; end if;
  insert into merchant_settlements (merchant_id, period_end, txn_count, gross_charged, commission, payout, created_by)
    values (p_merchant, now(), n, g, cm, g - cm, auth.uid()) returning id into sid;
  update merchant_txns set settlement_id = sid where merchant_id = p_merchant and settlement_id is null and not refunded;
  return sid;
end $$;

create or replace function public.refund_merchant_txn(p_txn bigint) returns numeric
language plpgsql security definer set search_path = public as $$
declare t merchant_txns%rowtype; m merchants%rowtype; bal numeric;
begin
  if current_role_name() <> 'Admin' then raise exception 'Only an admin can refund a merchant payment'; end if;
  select * into t from merchant_txns where id = p_txn for update;
  if not found then raise exception 'Payment not found'; end if;
  if t.refunded then raise exception 'This payment was already refunded'; end if;
  if t.settlement_id is not null then raise exception 'This payment is already settled with the merchant'; end if;
  select * into m from merchants where id = t.merchant_id;
  perform wallet_post(t.student_id, 'Refund', t.charged, t.reader_id, 'Refund: ' || m.name, auth.uid());
  update merchant_txns set refunded = true where id = t.id;
  select balance into bal from wallets where student_id = t.student_id;
  perform family_alert(t.student_id, 'Refund from ' || m.name, fmt_money(t.charged) || ' returned to the wallet. Balance ' || fmt_money(bal) || '.');
  return bal;
end $$;

-- ----------------------------------------------------------------- charging
-- Never raises on a normal decline. Returns {ok, result, message, charged, discount, balance}.
create or replace function public.merchant_charge(p_reader bigint, p_uid text, p_amount numeric, p_key text, p_by uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare r readers%rowtype; m merchants%rowtype; mt merchant_terms%rowtype; c cards%rowtype; s students%rowtype; w wallets%rowtype; t merchant_txns%rowtype;
  uid_ text := upper(trim(p_uid)); d numeric := 0; charged numeric(10,2); disc numeric(10,2); comm numeric(10,2); spent_today numeric; lid bigint; nb numeric; gross numeric(10,2);
begin
  select * into r from readers where id = p_reader;
  if not found or not r.is_active or r.kind <> 'Merchant' or r.merchant_id is null then return jsonb_build_object('ok', false, 'result', 'Reader unavailable', 'message', 'This is not an active merchant terminal'); end if;
  select * into m from merchants where id = r.merchant_id;
  if not m.is_active then return jsonb_build_object('ok', false, 'result', 'Merchant inactive', 'message', 'This merchant is not accepting cards'); end if;
  if p_key is not null then
    select * into t from merchant_txns where reader_id = r.id and idempotency_key = p_key;
    if found then return jsonb_build_object('ok', true, 'result', 'Accepted', 'message', 'Already charged', 'charged', t.charged, 'discount', t.discount, 'balance', (select balance from wallets where student_id = t.student_id)); end if;
  end if;
  if p_amount is null or p_amount <= 0 or p_amount > 5000 then return jsonb_build_object('ok', false, 'result', 'Bad amount', 'message', 'Amount must be between 0.01 and 5000.00'); end if;
  gross := round(p_amount, 2);
  select * into c from cards where uid = uid_;
  if not found then return jsonb_build_object('ok', false, 'result', 'Unknown card', 'message', 'Card not recognised'); end if;
  select * into s from students where id = c.student_id;
  if c.status <> 'Active' then return jsonb_build_object('ok', false, 'result', 'Blocked', 'message', 'Card is ' || lower(c.status)); end if;
  if not s.is_active then return jsonb_build_object('ok', false, 'result', 'Inactive student', 'message', 'Student is not active'); end if;

  select coalesce(max(discount_pct), 0) into d from merchant_offers
    where merchant_id = m.id and is_active and starts_on <= (now() at time zone campus_tz())::date and (ends_on is null or ends_on >= (now() at time zone campus_tz())::date);
  charged := round(gross * (100 - d) / 100, 2); disc := gross - charged;
  if charged <= 0 then charged := 0.01; disc := gross - charged; end if;

  select * into w from wallets where student_id = s.id for update;
  if not found then insert into wallets (student_id) values (s.id) returning * into w; end if;
  if w.is_paused then return jsonb_build_object('ok', false, 'result', 'Wallet paused', 'message', 'Wallet is paused by parent'); end if;
  if not w.allow_merchants then
    perform family_alert(s.id, 'Merchant payment declined', fmt_money(charged) || ' at ' || m.name || ' was declined: merchant spending is switched off.');
    return jsonb_build_object('ok', false, 'result', 'Merchants off', 'message', 'Merchant spending is off for this student');
  end if;
  if w.per_txn_limit is not null and charged > w.per_txn_limit then
    perform family_alert(s.id, 'Merchant payment declined', fmt_money(charged) || ' at ' || m.name || ' is above the per-purchase limit of ' || fmt_money(w.per_txn_limit) || '.');
    return jsonb_build_object('ok', false, 'result', 'Over limit', 'message', 'Above the per-purchase limit of ' || fmt_money(w.per_txn_limit));
  end if;
  select coalesce(sum(-amount), 0) into spent_today from wallet_ledger where student_id = s.id and kind in ('Purchase','Refund') and created_at >= campus_day_start();
  if w.daily_limit is not null and spent_today + charged > w.daily_limit then
    perform family_alert(s.id, 'Merchant payment declined', fmt_money(charged) || ' at ' || m.name || ' would pass the daily limit of ' || fmt_money(w.daily_limit) || '.');
    return jsonb_build_object('ok', false, 'result', 'Over limit', 'message', 'Daily limit of ' || fmt_money(w.daily_limit) || ' reached');
  end if;
  if w.balance < charged then return jsonb_build_object('ok', false, 'result', 'Insufficient balance', 'message', 'Balance ' || fmt_money(w.balance) || ', needs ' || fmt_money(charged)); end if;

  select * into mt from merchant_terms where merchant_id = m.id;
  comm := round(charged * coalesce(mt.commission_pct, 0) / 100, 2);
  lid := wallet_post(s.id, 'Purchase', -charged, r.id, 'Merchant: ' || m.name, p_by);
  insert into merchant_txns (merchant_id, student_id, reader_id, gross, discount, charged, commission, ledger_id, idempotency_key)
    values (m.id, s.id, r.id, gross, disc, charged, comm, lid, p_key);
  insert into tap_events (reader_id, card_uid, card_id, student_id, result) values (r.id, uid_, c.id, s.id, 'Accepted') on conflict do nothing;
  update readers set last_seen_at = now() where id = r.id;
  nb := w.balance - charged;
  perform family_alert(s.id, fmt_money(charged) || ' spent at ' || m.name, case when disc > 0 then 'Student discount saved ' || fmt_money(disc) || '. ' else '' end || 'Balance ' || fmt_money(nb) || '.');
  if nb < w.low_balance_at and w.balance >= w.low_balance_at then
    perform family_alert(s.id, 'Low wallet balance', 'Balance is ' || fmt_money(nb) || '. Please top up.');
  end if;
  return jsonb_build_object('ok', true, 'result', 'Accepted', 'message', 'Paid ' || fmt_money(charged) || case when disc > 0 then ' (saved ' || fmt_money(disc) || ')' else '' end || ', ' || split_part(s.name, ' ', 1),
    'charged', charged, 'discount', disc, 'balance', nb);
end $$;
revoke execute on function public.merchant_charge(bigint, text, numeric, text, uuid) from public, anon, authenticated;

create or replace function public.process_merchant_payment(p_reader_key text, p_card_uid text, p_amount numeric, p_key text default null) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare rid bigint;
begin
  select id into rid from readers where api_key_hash = hash_key(coalesce(p_reader_key, ''));
  if rid is null then raise exception 'Invalid reader key'; end if;
  return merchant_charge(rid, p_card_uid, p_amount, p_key, null);
end $$;
grant execute on function public.process_merchant_payment(text, text, numeric, text) to anon, authenticated;

create or replace function public.merchant_pos(p_reader bigint, p_card_uid text, p_amount numeric, p_key text default null) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if current_role_name() <> 'Admin' then raise exception 'Only an admin can use the web terminal'; end if;
  return merchant_charge(p_reader, p_card_uid, p_amount, p_key, auth.uid());
end $$;

revoke execute on function public.save_merchant(bigint, text, text, text, text, boolean, numeric, text, text, text), public.set_merchant_spending(bigint, boolean),
  public.settle_merchant(bigint), public.refund_merchant_txn(bigint), public.merchant_pos(bigint, text, numeric, text) from public, anon;
grant execute on function public.save_merchant(bigint, text, text, text, text, boolean, numeric, text, text, text), public.set_merchant_spending(bigint, boolean),
  public.settle_merchant(bigint), public.refund_merchant_txn(bigint), public.merchant_pos(bigint, text, numeric, text) to authenticated;

-- ------------------------------------------------------------- RLS + grants
alter table merchants enable row level security;
alter table merchant_terms enable row level security;
alter table merchant_offers enable row level security;
alter table merchant_txns enable row level security;
alter table merchant_settlements enable row level security;
grant select, insert, update, delete on merchants, merchant_terms, merchant_offers, merchant_txns, merchant_settlements to authenticated;
revoke insert, update, delete on merchants, merchant_terms, merchant_txns, merchant_settlements from authenticated;
grant select (merchant_id) on readers to authenticated;
grant update (merchant_id) on readers to authenticated;

create policy "read merchants" on merchants for select using (auth.uid() is not null);
create policy "admin read terms" on merchant_terms for select using (current_role_name() = 'Admin');
create policy "read offers" on merchant_offers for select using (auth.uid() is not null);
create policy "admin write offers" on merchant_offers for all using (current_role_name() = 'Admin') with check (current_role_name() = 'Admin');
create policy "read merchant txns" on merchant_txns for select using (card_can_see(student_id));
create policy "admin read settlements" on merchant_settlements for select using (current_role_name() = 'Admin');

insert into merchants (name, category, address, description) values
  ('Campus Bookstore', 'Stationery', 'Opposite main gate', 'Books, notebooks and stationery'),
  ('Green Leaf Cafe', 'Food', '2 min walk from the gate', 'Snacks, juices and lunch combos'),
  ('QuickCopy Xerox', 'Services', 'Next to the bookstore', 'Printing, photocopy and lamination');
insert into merchant_terms (merchant_id, commission_pct) select id, 2 from merchants;
insert into merchant_offers (merchant_id, title, discount_pct) select id, 'Student discount', case name when 'Green Leaf Cafe' then 10 when 'Campus Bookstore' then 5 else 15 end from merchants;
