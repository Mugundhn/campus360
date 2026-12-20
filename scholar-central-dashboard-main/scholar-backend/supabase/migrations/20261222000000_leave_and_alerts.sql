-- Stage 1: leave requests + in-app alerts for families.
create type leave_status as enum ('Pending','Approved','Rejected');
create type notification_type as enum ('Absence','Marks','Leave','Notice','General');

create table leave_requests (
  id           bigint generated always as identity primary key,
  student_id   bigint not null references students(id) on delete cascade,
  requested_by uuid   not null references profiles(id),
  from_date    date   not null,
  to_date      date   not null,
  reason       text   not null,
  status       leave_status not null default 'Pending',
  reviewed_by  uuid references profiles(id),
  reviewed_at  timestamptz,
  review_note  text,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  check (to_date >= from_date)
);
create index on leave_requests (student_id, status);
create trigger set_updated_at before update on leave_requests for each row execute function set_updated_at();

create table notifications (
  id          bigint generated always as identity primary key,
  user_id     uuid not null references profiles(id) on delete cascade,
  type        notification_type not null,
  title       varchar(200) not null,
  body        text,
  student_id  bigint references students(id) on delete cascade,
  ref_date    date,
  is_read     boolean not null default false,
  created_at  timestamptz not null default now()
);
create index on notifications (user_id, is_read, created_at desc);
-- one absence alert per person, student and day
create unique index notifications_absence_once on notifications (user_id, student_id, ref_date) where type = 'Absence';

-- Everyone who should hear about a student: linked parents plus the student's own login.
create or replace function public.family_user_ids(sid bigint) returns setof uuid
language sql stable security definer set search_path = public as $$
  select parent_id from parent_students where student_id = sid
  union
  select user_id from students where id = sid and user_id is not null
$$;

-- Absent with no approved leave covering that date -> alert the family.
create or replace function public.notify_absence() returns trigger
language plpgsql security definer set search_path = public as $$
declare sname text; covered boolean; u uuid;
begin
  if new.status <> 'Absent' then return new; end if;
  if tg_op = 'UPDATE' and old.status = 'Absent' then return new; end if;
  select name into sname from students where id = new.student_id;
  select exists (select 1 from leave_requests l where l.student_id = new.student_id and l.status = 'Approved'
                 and new.date between l.from_date and l.to_date) into covered;
  if covered then return new; end if;
  for u in select family_user_ids(new.student_id) loop
    insert into notifications (user_id, type, title, body, student_id, ref_date)
    values (u, 'Absence', sname || ' was absent without approved leave',
            sname || ' was marked absent on ' || to_char(new.date, 'DD Mon YYYY') ||
            ' and no approved leave covers this date. Please submit a leave request or contact the school.',
            new.student_id, new.date)
    on conflict do nothing;
  end loop;
  return new;
end $$;
create trigger attendance_absence_alert after insert or update of status on attendance
  for each row execute function notify_absence();

-- New result -> alert the family.
create or replace function public.notify_marks() returns trigger
language plpgsql security definer set search_path = public as $$
declare sname text; u uuid;
begin
  select name into sname from students where id = new.student_id;
  for u in select family_user_ids(new.student_id) loop
    insert into notifications (user_id, type, title, body, student_id)
    values (u, 'Marks', 'New result: ' || new.subject,
            sname || ' scored ' || new.marks || '/' || new.max_marks || ' (' ||
            round(new.marks / new.max_marks * 100) || '%) in ' || new.subject || ' - ' || new.exam_type || '.',
            new.student_id);
  end loop;
  return new;
end $$;
create trigger grades_marks_alert after insert on grades for each row execute function notify_marks();

-- New leave request -> alert admins and the class teacher.
create or replace function public.notify_leave_requested() returns trigger
language plpgsql security definer set search_path = public as $$
declare sname text; u uuid;
begin
  select name into sname from students where id = new.student_id;
  for u in
    select id from profiles where role = 'Admin' and is_active
    union
    select t.user_id from students s join classes c on c.id = s.class_id join teachers t on t.id = c.teacher_id
      where s.id = new.student_id and t.user_id is not null
  loop
    insert into notifications (user_id, type, title, body, student_id)
    values (u, 'Leave', 'New leave request: ' || sname,
            sname || ' - ' || to_char(new.from_date, 'DD Mon') || ' to ' || to_char(new.to_date, 'DD Mon YYYY') || '. ' || new.reason,
            new.student_id);
  end loop;
  return new;
end $$;
create trigger leave_requested_alert after insert on leave_requests for each row execute function notify_leave_requested();

-- Leave approved or rejected -> alert the requester and the family.
create or replace function public.notify_leave_decided() returns trigger
language plpgsql security definer set search_path = public as $$
declare sname text; u uuid;
begin
  if new.status = old.status or new.status = 'Pending' then return new; end if;
  select name into sname from students where id = new.student_id;
  for u in select new.requested_by union select family_user_ids(new.student_id) loop
    insert into notifications (user_id, type, title, body, student_id)
    values (u, 'Leave', 'Leave request ' || lower(new.status::text) || ': ' || sname,
            to_char(new.from_date, 'DD Mon') || ' to ' || to_char(new.to_date, 'DD Mon YYYY') ||
            coalesce('. Note: ' || new.review_note, ''),
            new.student_id);
  end loop;
  return new;
end $$;
create trigger leave_decided_alert after update of status on leave_requests for each row execute function notify_leave_decided();

-- Row Level Security + grants
alter table leave_requests enable row level security;
alter table notifications  enable row level security;
grant select, insert, update, delete on leave_requests, notifications to authenticated;

create policy "read leave" on leave_requests for select using (
  requested_by = auth.uid()
  or current_role_name() in ('Admin','Teacher')
  or exists (select 1 from students s where s.id = leave_requests.student_id and s.user_id = auth.uid())
  or exists (select 1 from parent_students ps where ps.student_id = leave_requests.student_id and ps.parent_id = auth.uid()));
create policy "create own leave" on leave_requests for insert with check (
  requested_by = auth.uid() and status = 'Pending' and (
    exists (select 1 from students s where s.id = student_id and s.user_id = auth.uid())
    or exists (select 1 from parent_students ps where ps.student_id = leave_requests.student_id and ps.parent_id = auth.uid())));
create policy "staff review leave" on leave_requests for update
  using (current_role_name() in ('Admin','Teacher')) with check (current_role_name() in ('Admin','Teacher'));
create policy "cancel own pending leave" on leave_requests for delete
  using ((requested_by = auth.uid() and status = 'Pending') or current_role_name() = 'Admin');

create policy "read own notifications"   on notifications for select using (user_id = auth.uid());
create policy "update own notifications" on notifications for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "delete own notifications" on notifications for delete using (user_id = auth.uid());
