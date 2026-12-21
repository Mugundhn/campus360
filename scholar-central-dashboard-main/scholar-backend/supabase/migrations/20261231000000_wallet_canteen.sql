-- Phase 3: Smart wallet (append-only ledger), parent spending controls and canteen checkout.
-- NOTE: top-ups here are recorded by the school office (cash/UPI at the counter). Online
-- top-up via a payment gateway is a later step and needs a legal/payment-partner decision.

create table wallets (
  student_id      bigint primary key references students(id) on delete cascade,
  balance         numeric(10,2) not null default 0 check (balance >= 0),
  daily_limit     numeric(8,2) check (daily_limit is null or daily_limit > 0),
  per_txn_limit   numeric(8,2) check (per_txn_limit is null or per_txn_limit > 0),
  low_balance_at  numeric(8,2) not null default 50 check (low_balance_at >= 0),
  is_paused       boolean not null default false,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create trigger set_updated_at before update on wallets for each row execute function set_updated_at();

create or replace function public.create_wallet() returns trigger language plpgsql security definer set search_path = public as $$
begin insert into wallets (student_id) values (new.id) on conflict do nothing; return new; end $$;
create trigger student_wallet after insert on students for each row execute function create_wallet();
insert into wallets (student_id) select id from students on conflict do nothing;

create table wallet_ledger (
  id             bigint generated always as identity primary key,
  student_id     bigint not null references students(id) on delete cascade,
  kind           varchar(12) not null check (kind in ('TopUp','Purchase','Refund','Adjustment')),
  amount         numeric(10,2) not null check (amount <> 0),
  balance_after  numeric(10,2) not null check (balance_after >= 0),
  reader_id      bigint references readers(id) on delete set null,
  note           text,
  created_by     uuid references profiles(id),
  created_at     timestamptz not null default now()
);
create index on wallet_ledger (student_id, created_at desc);

-- the ledger is append-only, for everyone
create or replace function public.ledger_immutable() returns trigger language plpgsql as $$
begin raise exception 'The wallet ledger cannot be changed or deleted'; end $$;
create trigger wallet_ledger_no_change before update or delete on wallet_ledger for each row execute function ledger_immutable();

create table canteen_items (
  id            bigint generated always as identity primary key,
  name          varchar(80) not null unique,
  category      varchar(30) not null default 'Snacks',
  price         numeric(7,2) not null check (price > 0),
  is_available  boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create trigger set_updated_at before update on canteen_items for each row execute function set_updated_at();

create table canteen_orders (
  id               bigint generated always as identity primary key,
  student_id       bigint not null references students(id) on delete cascade,
  reader_id        bigint references readers(id) on delete set null,
  total            numeric(10,2) not null check (total > 0),
  ledger_id        bigint references wallet_ledger(id),
  refunded         boolean not null default false,
  idempotency_key  varchar(64),
  created_at       timestamptz not null default now(),
  unique (reader_id, idempotency_key)
);
create index on canteen_orders (student_id, created_at desc);
create table canteen_order_items (
  id          bigint generated always as identity primary key,
  order_id    bigint not null references canteen_orders(id) on delete cascade,
  item_id     bigint references canteen_items(id) on delete set null,
  name        varchar(80) not null,
  qty         int not null check (qty between 1 and 20),
  unit_price  numeric(7,2) not null
);
create index on canteen_order_items (order_id);

-- ------------------------------------------------------------- core posting
-- The only way money moves: locks the wallet, refuses to go below zero, writes the ledger row.
create or replace function public.wallet_post(p_student bigint, p_kind text, p_amount numeric, p_reader bigint, p_note text, p_by uuid) returns bigint
language plpgsql security definer set search_path = public as $$
declare w wallets%rowtype; nb numeric(10,2); lid bigint;
begin
  select * into w from wallets where student_id = p_student for update;
  if not found then insert into wallets (student_id) values (p_student) returning * into w; end if;
  nb := w.balance + p_amount;
  if nb < 0 then raise exception 'Insufficient balance'; end if;
  if nb > 20000 then raise exception 'A wallet cannot hold more than 20000.00'; end if;
  update wallets set balance = nb where student_id = p_student;
  insert into wallet_ledger (student_id, kind, amount, balance_after, reader_id, note, created_by)
    values (p_student, p_kind, p_amount, nb, p_reader, p_note, p_by) returning id into lid;
  return lid;
end $$;
revoke execute on function public.wallet_post(bigint, text, numeric, bigint, text, uuid) from public, anon, authenticated;

insert into campus_settings (key, value) values ('currency_symbol', '$') on conflict do nothing;
create or replace function public.fmt_money(n numeric) returns text language sql stable security definer set search_path = public as
$$ select coalesce((select value from campus_settings where key = 'currency_symbol'), '') || to_char(n, 'FM999990.00') $$;

-- ------------------------------------------------------------ office actions
create or replace function public.wallet_topup(p_student bigint, p_amount numeric, p_note text default null) returns numeric
language plpgsql security definer set search_path = public as $$
declare lid bigint; bal numeric;
begin
  if current_role_name() <> 'Admin' then raise exception 'Only an admin can add money to a wallet'; end if;
  if p_amount is null or p_amount <= 0 or p_amount > 10000 then raise exception 'Top-up must be between 0.01 and 10000.00'; end if;
  lid := wallet_post(p_student, 'TopUp', round(p_amount, 2), null, p_note, auth.uid());
  select balance into bal from wallets where student_id = p_student;
  perform family_alert(p_student, 'Wallet topped up', fmt_money(round(p_amount, 2)) || ' added. Balance ' || fmt_money(bal) || '.');
  return bal;
end $$;

create or replace function public.refund_order(p_order bigint) returns numeric
language plpgsql security definer set search_path = public as $$
declare o canteen_orders%rowtype; bal numeric;
begin
  if current_role_name() <> 'Admin' then raise exception 'Only an admin can refund an order'; end if;
  select * into o from canteen_orders where id = p_order for update;
  if not found then raise exception 'Order not found'; end if;
  if o.refunded then raise exception 'This order was already refunded'; end if;
  perform wallet_post(o.student_id, 'Refund', o.total, o.reader_id, 'Refund of canteen order #' || o.id, auth.uid());
  update canteen_orders set refunded = true where id = o.id;
  select balance into bal from wallets where student_id = o.student_id;
  perform family_alert(o.student_id, 'Canteen refund', fmt_money(o.total) || ' refunded. Balance ' || fmt_money(bal) || '.');
  return bal;
end $$;

-- Parents (or an admin) set spending controls. Students cannot loosen their own limits.
create or replace function public.set_wallet_controls(p_student bigint, p_daily numeric, p_per_txn numeric, p_low numeric, p_paused boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not (current_role_name() = 'Admin' or exists (select 1 from parent_students where parent_id = auth.uid() and student_id = p_student)) then
    raise exception 'Only a parent or an admin can change wallet limits';
  end if;
  update wallets set daily_limit = nullif(p_daily, 0), per_txn_limit = nullif(p_per_txn, 0), low_balance_at = coalesce(p_low, low_balance_at), is_paused = coalesce(p_paused, is_paused)
    where student_id = p_student;
  if not found then raise exception 'Wallet not found'; end if;
end $$;

-- A student may pause their own wallet (lost phone / card) but never resume it or change limits.
create or replace function public.pause_my_wallet(p_student bigint) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not card_can_see(p_student) then raise exception 'Wallet not found'; end if;
  update wallets set is_paused = true where student_id = p_student;
end $$;

-- ----------------------------------------------------------------- checkout
-- items: [{"item_id": 1, "qty": 2}, ...]. Returns {ok, result, message, balance, order_id}; never raises on a normal decline.
create or replace function public.canteen_checkout(p_reader bigint, p_uid text, p_items jsonb, p_key text, p_by uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare r readers%rowtype; c cards%rowtype; s students%rowtype; w wallets%rowtype; o canteen_orders%rowtype; it record;
  total numeric(10,2) := 0; spent_today numeric; lid bigint; oid bigint; uid_ text := upper(trim(p_uid));
  rows_ jsonb := '[]'::jsonb; nb numeric;
begin
  select * into r from readers where id = p_reader;
  if not found or not r.is_active or r.kind <> 'Canteen' then return jsonb_build_object('ok', false, 'result', 'Reader unavailable', 'message', 'This is not an active canteen reader'); end if;
  if p_key is not null then
    select * into o from canteen_orders where reader_id = r.id and idempotency_key = p_key;
    if found then return jsonb_build_object('ok', true, 'result', 'Accepted', 'message', 'Already charged', 'order_id', o.id, 'balance', (select balance from wallets where student_id = o.student_id)); end if;
  end if;
  select * into c from cards where uid = uid_;
  if not found then return jsonb_build_object('ok', false, 'result', 'Unknown card', 'message', 'Card not recognised'); end if;
  select * into s from students where id = c.student_id;
  if c.status <> 'Active' then return jsonb_build_object('ok', false, 'result', 'Blocked', 'message', 'Card is ' || lower(c.status)); end if;
  if not s.is_active then return jsonb_build_object('ok', false, 'result', 'Inactive student', 'message', 'Student is not active'); end if;

  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then return jsonb_build_object('ok', false, 'result', 'Empty order', 'message', 'Add at least one item'); end if;
  for it in select (e->>'item_id')::bigint as item_id, (e->>'qty')::int as qty from jsonb_array_elements(p_items) e loop
    declare ci canteen_items%rowtype;
    begin
      if it.qty is null or it.qty < 1 or it.qty > 20 then return jsonb_build_object('ok', false, 'result', 'Bad order', 'message', 'Quantity must be 1 to 20'); end if;
      select * into ci from canteen_items where id = it.item_id;
      if not found or not ci.is_available then return jsonb_build_object('ok', false, 'result', 'Item unavailable', 'message', coalesce(ci.name, 'An item') || ' is not available'); end if;
      total := total + ci.price * it.qty;
      rows_ := rows_ || jsonb_build_array(jsonb_build_object('item_id', ci.id, 'name', ci.name, 'qty', it.qty, 'price', ci.price));
    end;
  end loop;

  select * into w from wallets where student_id = s.id for update;
  if not found then insert into wallets (student_id) values (s.id) returning * into w; end if;
  if w.is_paused then
    perform family_alert(s.id, 'Canteen purchase declined', fmt_money(total) || ' was declined: the wallet is paused.');
    return jsonb_build_object('ok', false, 'result', 'Wallet paused', 'message', 'Wallet is paused by parent');
  end if;
  if w.per_txn_limit is not null and total > w.per_txn_limit then
    perform family_alert(s.id, 'Canteen purchase declined', fmt_money(total) || ' is above the per-purchase limit of ' || fmt_money(w.per_txn_limit) || '.');
    return jsonb_build_object('ok', false, 'result', 'Over limit', 'message', 'Above the per-purchase limit of ' || fmt_money(w.per_txn_limit));
  end if;
  select coalesce(sum(-amount), 0) into spent_today from wallet_ledger where student_id = s.id and kind in ('Purchase','Refund') and created_at >= campus_day_start();
  if w.daily_limit is not null and spent_today + total > w.daily_limit then
    perform family_alert(s.id, 'Canteen purchase declined', fmt_money(total) || ' would pass the daily limit of ' || fmt_money(w.daily_limit) || '.');
    return jsonb_build_object('ok', false, 'result', 'Over limit', 'message', 'Daily limit of ' || fmt_money(w.daily_limit) || ' reached');
  end if;
  if w.balance < total then return jsonb_build_object('ok', false, 'result', 'Insufficient balance', 'message', 'Balance ' || fmt_money(w.balance) || ', needs ' || fmt_money(total)); end if;

  lid := wallet_post(s.id, 'Purchase', -total, r.id, 'Canteen at ' || r.name, p_by);
  insert into canteen_orders (student_id, reader_id, total, ledger_id, idempotency_key) values (s.id, r.id, total, lid, p_key) returning id into oid;
  insert into canteen_order_items (order_id, item_id, name, qty, unit_price)
    select oid, (e->>'item_id')::bigint, e->>'name', (e->>'qty')::int, (e->>'price')::numeric from jsonb_array_elements(rows_) e;
  insert into tap_events (reader_id, card_uid, card_id, student_id, result) values (r.id, uid_, c.id, s.id, 'Accepted') on conflict do nothing;
  update readers set last_seen_at = now() where id = r.id;
  nb := w.balance - total;
  perform family_alert(s.id, fmt_money(total) || ' spent at canteen', 'Balance ' || fmt_money(nb) || '.');
  if nb < w.low_balance_at and w.balance >= w.low_balance_at then
    perform family_alert(s.id, 'Low wallet balance', 'Balance is ' || fmt_money(nb) || '. Please top up.');
  end if;
  return jsonb_build_object('ok', true, 'result', 'Accepted', 'message', 'Paid ' || fmt_money(total) || ', ' || split_part(s.name, ' ', 1), 'order_id', oid, 'balance', nb, 'total', total);
end $$;
revoke execute on function public.canteen_checkout(bigint, text, jsonb, text, uuid) from public, anon, authenticated;

-- Hardware / POS terminal path: authenticated by the canteen reader's key.
create or replace function public.process_purchase(p_reader_key text, p_card_uid text, p_items jsonb, p_key text default null) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare rid bigint;
begin
  select id into rid from readers where api_key_hash = hash_key(coalesce(p_reader_key, ''));
  if rid is null then raise exception 'Invalid reader key'; end if;
  return canteen_checkout(rid, p_card_uid, p_items, p_key, null);
end $$;

-- Admin web POS.
create or replace function public.pos_checkout(p_reader bigint, p_card_uid text, p_items jsonb, p_key text default null) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if current_role_name() <> 'Admin' then raise exception 'Only an admin can use the web POS'; end if;
  return canteen_checkout(p_reader, p_card_uid, p_items, p_key, auth.uid());
end $$;

revoke execute on function public.wallet_topup(bigint, numeric, text), public.refund_order(bigint), public.set_wallet_controls(bigint, numeric, numeric, numeric, boolean),
  public.pause_my_wallet(bigint), public.pos_checkout(bigint, text, jsonb, text) from public, anon;
grant execute on function public.wallet_topup(bigint, numeric, text), public.refund_order(bigint), public.set_wallet_controls(bigint, numeric, numeric, numeric, boolean),
  public.pause_my_wallet(bigint), public.pos_checkout(bigint, text, jsonb, text) to authenticated;
grant execute on function public.process_purchase(text, text, jsonb, text) to anon, authenticated;

-- ------------------------------------------------------------- RLS + grants
alter table wallets enable row level security;
alter table wallet_ledger enable row level security;
alter table canteen_items enable row level security;
alter table canteen_orders enable row level security;
alter table canteen_order_items enable row level security;
grant select, insert, update, delete on wallets, wallet_ledger, canteen_items, canteen_orders, canteen_order_items to authenticated;
-- money only moves through the functions above
revoke insert, update, delete on wallets, wallet_ledger, canteen_orders, canteen_order_items from authenticated;

create policy "read wallets" on wallets for select using (card_can_see(student_id));
create policy "read ledger" on wallet_ledger for select using (card_can_see(student_id));
create policy "read menu" on canteen_items for select using (auth.uid() is not null);
create policy "admin write menu" on canteen_items for all using (current_role_name() = 'Admin') with check (current_role_name() = 'Admin');
create policy "read orders" on canteen_orders for select using (card_can_see(student_id));
create policy "read order items" on canteen_order_items for select using (exists (select 1 from canteen_orders o where o.id = order_id and card_can_see(o.student_id)));

insert into canteen_items (name, category, price) values
  ('Veg Sandwich', 'Snacks', 35), ('Samosa', 'Snacks', 15), ('Idli (2 pcs)', 'Breakfast', 25), ('Masala Dosa', 'Breakfast', 45),
  ('Veg Meals', 'Lunch', 60), ('Fruit Cup', 'Healthy', 30), ('Lemon Juice', 'Drinks', 20), ('Milk', 'Drinks', 18), ('Water Bottle', 'Drinks', 10);
