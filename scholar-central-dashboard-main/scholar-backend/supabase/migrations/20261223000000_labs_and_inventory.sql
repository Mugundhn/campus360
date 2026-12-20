-- Stage 2: lab management + inventory.
create extension if not exists btree_gist;

create type lab_status as enum ('Available','Maintenance');
create type booking_status as enum ('Scheduled','Cancelled','Completed');
create type item_condition as enum ('Good','Needs Repair','Retired');
create type stock_txn_type as enum ('Restock','Issue','Return','Damaged','Adjust');

create table labs (
  id bigint generated always as identity primary key,
  name varchar(100) not null unique,
  room varchar(50),
  capacity int not null default 30 check (capacity > 0),
  status lab_status not null default 'Available',
  in_charge_id bigint references teachers(id) on delete set null,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger set_updated_at before update on labs for each row execute function set_updated_at();

create table lab_bookings (
  id bigint generated always as identity primary key,
  lab_id bigint not null references labs(id) on delete cascade,
  booked_by uuid not null references profiles(id),
  class_id bigint references classes(id) on delete set null,
  purpose varchar(200) not null,
  booking_date date not null,
  start_time time not null,
  end_time time not null,
  status booking_status not null default 'Scheduled',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (end_time > start_time),
  exclude using gist (lab_id with =, tsrange(booking_date + start_time, booking_date + end_time) with &&) where (status = 'Scheduled')
);
create index on lab_bookings (booking_date);
create trigger set_updated_at before update on lab_bookings for each row execute function set_updated_at();

create table inventory_items (
  id bigint generated always as identity primary key,
  lab_id bigint references labs(id) on delete set null,
  name varchar(150) not null,
  category varchar(80) not null default 'General',
  sku varchar(60) unique,
  unit varchar(20) not null default 'pcs',
  quantity int not null default 0 check (quantity >= 0),
  min_quantity int not null default 0 check (min_quantity >= 0),
  condition item_condition not null default 'Good',
  last_maintenance date,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on inventory_items (lab_id);
create trigger set_updated_at before update on inventory_items for each row execute function set_updated_at();

create table inventory_transactions (
  id bigint generated always as identity primary key,
  item_id bigint not null references inventory_items(id) on delete cascade,
  type stock_txn_type not null,
  quantity int not null check (quantity <> 0),
  issued_to varchar(120),
  by_user uuid not null references profiles(id),
  note text,
  created_at timestamptz not null default now()
);
create index on inventory_transactions (item_id, created_at desc);

-- Apply a stock movement to the item; block going below zero; alert admins when stock runs low.
create or replace function public.apply_stock_txn() returns trigger
language plpgsql security definer set search_path = public as $$
declare it inventory_items%rowtype; delta int; newq int; u uuid;
begin
  select * into it from inventory_items where id = new.item_id for update;
  delta := case new.type when 'Restock' then abs(new.quantity) when 'Return' then abs(new.quantity)
                         when 'Issue' then -abs(new.quantity) when 'Damaged' then -abs(new.quantity)
                         else new.quantity end;
  newq := it.quantity + delta;
  if newq < 0 then raise exception 'Insufficient stock: only % % of % available', it.quantity, it.unit, it.name; end if;
  update inventory_items set quantity = newq where id = it.id;
  if it.min_quantity > 0 and newq <= it.min_quantity and it.quantity > it.min_quantity then
    for u in select id from profiles where role = 'Admin' and is_active loop
      insert into notifications (user_id, type, title, body)
      values (u, 'General', 'Low stock: ' || it.name,
              it.name || ' is down to ' || newq || ' ' || it.unit || ' (minimum ' || it.min_quantity || ').');
    end loop;
  end if;
  return new;
end $$;
create trigger inventory_txn_apply before insert on inventory_transactions for each row execute function apply_stock_txn();

-- RLS + grants
alter table labs enable row level security;
alter table lab_bookings enable row level security;
alter table inventory_items enable row level security;
alter table inventory_transactions enable row level security;
grant select, insert, update, delete on labs, lab_bookings, inventory_items, inventory_transactions to authenticated;

create policy "staff read labs" on labs for select using (current_role_name() in ('Admin','Teacher'));
create policy "admin write labs" on labs for all using (current_role_name() = 'Admin') with check (current_role_name() = 'Admin');

create policy "staff read bookings" on lab_bookings for select using (current_role_name() in ('Admin','Teacher'));
create policy "staff create bookings" on lab_bookings for insert with check (booked_by = auth.uid() and current_role_name() in ('Admin','Teacher'));
create policy "own or admin update bookings" on lab_bookings for update using (booked_by = auth.uid() or current_role_name() = 'Admin') with check (booked_by = auth.uid() or current_role_name() = 'Admin');
create policy "own or admin delete bookings" on lab_bookings for delete using (booked_by = auth.uid() or current_role_name() = 'Admin');

create policy "staff read items" on inventory_items for select using (current_role_name() in ('Admin','Teacher'));
create policy "admin write items" on inventory_items for all using (current_role_name() = 'Admin') with check (current_role_name() = 'Admin');

create policy "staff read txns" on inventory_transactions for select using (current_role_name() in ('Admin','Teacher'));
create policy "staff add txns" on inventory_transactions for insert with check (
  by_user = auth.uid() and (current_role_name() = 'Admin' or (current_role_name() = 'Teacher' and type in ('Issue','Return','Damaged'))));

-- Demo data
insert into labs (name, room, capacity, status) values
  ('Computer Science Lab','Block A - 101',30,'Available'),
  ('Physics Lab','Block B - 204',25,'Available'),
  ('Chemistry Lab','Block B - 110',25,'Maintenance'),
  ('Biology Lab','Block C - 003',30,'Available');
insert into inventory_items (lab_id, name, category, sku, unit, quantity, min_quantity, condition, last_maintenance)
select l.id, v.name, v.cat, v.sku, v.unit, v.q, v.minq, v.cond::item_condition, v.lm::date
from (values
  ('Biology Lab','Compound Microscope','Equipment','BIO-MIC-01','pcs',12,5,'Good','2026-11-10'),
  ('Biology Lab','Prepared Slides Set','Consumable','BIO-SLD-01','sets',40,15,'Good',null),
  ('Chemistry Lab','Bunsen Burner','Equipment','CHM-BUN-01','pcs',20,8,'Needs Repair','2026-09-15'),
  ('Chemistry Lab','Safety Goggles','Safety','CHM-GOG-01','pcs',9,10,'Good',null),
  ('Chemistry Lab','Test Tubes (pack of 50)','Consumable','CHM-TUB-01','packs',30,10,'Good',null),
  ('Physics Lab','Digital Multimeter','Equipment','PHY-MUL-01','pcs',10,4,'Good','2026-10-22'),
  ('Physics Lab','Oscilloscope','Equipment','PHY-OSC-01','pcs',4,2,'Good','2026-10-20'),
  ('Computer Science Lab','Desktop Computer','Equipment','CSL-PC-01','pcs',30,25,'Good','2026-12-01'),
  ('Computer Science Lab','Ethernet Cable (2m)','Consumable','CSL-ETH-01','pcs',60,20,'Good',null)
) as v(lab,name,cat,sku,unit,q,minq,cond,lm) join labs l on l.name = v.lab;
