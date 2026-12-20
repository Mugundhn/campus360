-- Stage 3: fees (invoices, payments, receipts, reminders) + class timetable.

create table fee_invoices (
  id bigint generated always as identity primary key,
  student_id bigint not null references students(id) on delete cascade,
  title varchar(150) not null,
  amount numeric(10,2) not null check (amount > 0),
  due_date date not null,
  created_by uuid references profiles(id),
  created_at timestamptz not null default now()
);
create index on fee_invoices (student_id);
create index on fee_invoices (due_date);

create table fee_payments (
  id bigint generated always as identity primary key,
  invoice_id bigint not null references fee_invoices(id) on delete cascade,
  amount numeric(10,2) not null check (amount > 0),
  method varchar(30) not null default 'Cash',
  paid_on date not null default current_date,
  receipt_no varchar(30) unique,
  note text,
  recorded_by uuid not null references profiles(id),
  created_at timestamptz not null default now()
);
create index on fee_payments (invoice_id);

-- Invoice with paid / balance computed; runs with the caller's RLS.
create view fee_invoice_status with (security_invoker = true) as
  select i.*, coalesce(sum(p.amount), 0)::numeric(10,2) as paid, (i.amount - coalesce(sum(p.amount), 0))::numeric(10,2) as balance
  from fee_invoices i left join fee_payments p on p.invoice_id = i.id
  group by i.id;
grant select on fee_invoice_status to authenticated;

-- Receipt number + block overpayment.
create or replace function public.prepare_payment() returns trigger
language plpgsql security definer set search_path = public as $$
declare inv fee_invoices%rowtype; paid numeric;
begin
  select * into inv from fee_invoices where id = new.invoice_id for update;
  select coalesce(sum(amount), 0) into paid from fee_payments where invoice_id = new.invoice_id;
  if paid + new.amount > inv.amount then
    raise exception 'Payment exceeds the balance: only % is still due', (inv.amount - paid);
  end if;
  new.receipt_no := 'RCT-' || to_char(new.paid_on, 'YYYY') || '-' || lpad(new.id::text, 5, '0');
  return new;
end $$;
create trigger fee_payment_prepare before insert on fee_payments for each row execute function prepare_payment();

-- Alert the family about a new invoice.
create or replace function public.notify_invoice() returns trigger
language plpgsql security definer set search_path = public as $$
declare sname text; u uuid;
begin
  select name into sname from students where id = new.student_id;
  for u in select family_user_ids(new.student_id) loop
    insert into notifications (user_id, type, title, body, student_id)
    values (u, 'General', 'New fee due: ' || new.title,
            sname || ' - amount ' || new.amount || ', due ' || to_char(new.due_date, 'DD Mon YYYY') || '.', new.student_id);
  end loop;
  return new;
end $$;
create trigger fee_invoice_alert after insert on fee_invoices for each row execute function notify_invoice();

-- Alert the family when a payment is recorded.
create or replace function public.notify_payment() returns trigger
language plpgsql security definer set search_path = public as $$
declare inv fee_invoices%rowtype; u uuid;
begin
  select * into inv from fee_invoices where id = new.invoice_id;
  for u in select family_user_ids(inv.student_id) loop
    insert into notifications (user_id, type, title, body, student_id)
    values (u, 'General', 'Payment received: ' || inv.title,
            'Amount ' || new.amount || ' received (' || new.method || '). Receipt ' || new.receipt_no || '.', inv.student_id);
  end loop;
  return new;
end $$;
create trigger fee_payment_alert after insert on fee_payments for each row execute function notify_payment();

-- Admin action: remind families about overdue balances (once per invoice per person per day).
create or replace function public.send_fee_reminders() returns int
language plpgsql security definer set search_path = public as $$
declare r record; u uuid; n int := 0; t text;
begin
  if current_role_name() <> 'Admin' then raise exception 'Only an admin can send reminders'; end if;
  for r in select * from fee_invoice_status where balance > 0 and due_date < current_date loop
    t := 'Fee overdue: ' || r.title;
    for u in select family_user_ids(r.student_id) loop
      if not exists (select 1 from notifications where user_id = u and title = t and student_id = r.student_id and created_at::date = current_date) then
        insert into notifications (user_id, type, title, body, student_id)
        values (u, 'General', t, 'Balance ' || r.balance || ' was due on ' || to_char(r.due_date, 'DD Mon YYYY') || '. Please pay at the school office.', r.student_id);
        n := n + 1;
      end if;
    end loop;
  end loop;
  return n;
end $$;
grant execute on function public.send_fee_reminders() to authenticated;

-- Timetable
create table timetable_slots (
  id bigint generated always as identity primary key,
  class_id bigint not null references classes(id) on delete cascade,
  day_of_week smallint not null check (day_of_week between 1 and 7),
  start_time time not null,
  end_time time not null,
  subject varchar(100) not null,
  teacher_id bigint references teachers(id) on delete set null,
  room varchar(50),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (end_time > start_time),
  exclude using gist (class_id with =, day_of_week with =, tsrange(date '2000-01-01' + start_time, date '2000-01-01' + end_time) with &&),
  exclude using gist (teacher_id with =, day_of_week with =, tsrange(date '2000-01-01' + start_time, date '2000-01-01' + end_time) with &&) where (teacher_id is not null)
);
create trigger set_updated_at before update on timetable_slots for each row execute function set_updated_at();

-- RLS + grants
alter table fee_invoices enable row level security;
alter table fee_payments enable row level security;
alter table timetable_slots enable row level security;
grant select, insert, update, delete on fee_invoices, fee_payments, timetable_slots to authenticated;

create policy "read invoices" on fee_invoices for select using (
  current_role_name() = 'Admin'
  or exists (select 1 from students s where s.id = fee_invoices.student_id and s.user_id = auth.uid())
  or exists (select 1 from parent_students ps where ps.student_id = fee_invoices.student_id and ps.parent_id = auth.uid()));
create policy "admin write invoices" on fee_invoices for all using (current_role_name() = 'Admin') with check (current_role_name() = 'Admin');

create policy "read payments" on fee_payments for select using (
  exists (select 1 from fee_invoices i where i.id = fee_payments.invoice_id and (
    current_role_name() = 'Admin'
    or exists (select 1 from students s where s.id = i.student_id and s.user_id = auth.uid())
    or exists (select 1 from parent_students ps where ps.student_id = i.student_id and ps.parent_id = auth.uid()))));
create policy "admin add payments" on fee_payments for insert with check (current_role_name() = 'Admin' and recorded_by = auth.uid());
create policy "admin delete payments" on fee_payments for delete using (current_role_name() = 'Admin');

create policy "read timetable" on timetable_slots for select using (
  current_role_name() in ('Admin','Teacher')
  or exists (select 1 from students s where s.class_id = timetable_slots.class_id and (
    s.user_id = auth.uid() or exists (select 1 from parent_students ps where ps.student_id = s.id and ps.parent_id = auth.uid()))));
create policy "admin write timetable" on timetable_slots for all using (current_role_name() = 'Admin') with check (current_role_name() = 'Admin');

-- Demo data: class 10-A timetable (Mon-Fri, 4 periods) and two invoices for the demo student.
insert into timetable_slots (class_id, day_of_week, start_time, end_time, subject, teacher_id, room)
select s.class_id, s.d, s.st, s.en, s.subj, case when s.subj = 'Mathematics' then (select id from teachers order by id limit 1) end, 'Room 10A'
from (
  select c.id as class_id, d, p.st::time as st, p.en::time as en,
         (array['Mathematics','English','Science','History','Computer Science','Physical Education'])[((d + p.n) % 6) + 1] as subj
  from classes c cross join generate_series(1,5) d
  cross join (values (0,'09:00','09:45'),(1,'09:50','10:35'),(2,'10:50','11:35'),(3,'11:40','12:25')) as p(n,st,en)
  where c.name = '10-A') s;

insert into fee_invoices (student_id, title, amount, due_date)
select id, 'Tuition Fee - Term 1', 1200, date '2026-12-10' from students order by id limit 1;
insert into fee_invoices (student_id, title, amount, due_date)
select id, 'Lab Fee', 150, date '2027-01-15' from students order by id limit 1;
insert into fee_payments (invoice_id, amount, method, recorded_by)
select (select id from fee_invoices where title = 'Tuition Fee - Term 1' limit 1), 500, 'Cash', (select id from profiles where role = 'Admin' limit 1);
