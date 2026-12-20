-- Demo data for presentations. Run once in the Supabase SQL editor (after the init migration).
-- Creates 4 login accounts matching the demo buttons on the login page, plus sample data.
-- Safe to re-run: existing demo users and rows are skipped.
-- DO NOT keep these accounts in a real production system (passwords are public in the frontend code).

create extension if not exists pgcrypto;

do $$
declare
  d record;
  uid uuid;
begin
  for d in select * from (values
    ('admin@example.com',   'admin123',   'Admin User',   'Admin'),
    ('teacher@example.com', 'teacher123', 'Sarah Johnson','Teacher'),
    ('student@example.com', 'student123', 'Alex Carter',  'Student'),
    ('parent@example.com',  'parent123',  'Michael Carter','Parent')
  ) as t(email, pw, name, role)
  loop
    select id into uid from auth.users where email = d.email;
    if uid is null then
      uid := gen_random_uuid();
      insert into auth.users (
        instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
        raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
        confirmation_token, recovery_token, email_change_token_new, email_change)
      values (
        '00000000-0000-0000-0000-000000000000', uid, 'authenticated', 'authenticated',
        d.email, crypt(d.pw, gen_salt('bf')), now(),
        '{"provider":"email","providers":["email"]}', jsonb_build_object('name', d.name),
        now(), now(), '', '', '', '');
      insert into auth.identities (
        id, user_id, provider_id, provider, identity_data, last_sign_in_at, created_at, updated_at)
      values (
        gen_random_uuid(), uid, uid::text, 'email',
        jsonb_build_object('sub', uid::text, 'email', d.email, 'email_verified', true),
        now(), now(), now());
    end if;
    -- profile is created by the signup trigger as 'Student'; set the real role
    insert into profiles (id, name, email, role) values (uid, d.name, d.email, d.role::user_role)
    on conflict (id) do update set role = excluded.role, name = excluded.name;
  end loop;
end $$;

-- Teacher record
insert into teachers (user_id, name, employee_id, subject, qualification, experience, phone)
select id, 'Sarah Johnson', 'EMP001', 'Mathematics', 'M.Sc. Mathematics', 8, '9000000001'
from profiles where email = 'teacher@example.com'
on conflict (employee_id) do nothing;

-- Class
insert into classes (teacher_id, name, grade, section, capacity)
select t.id, '10-A', 10, 'A', 40 from teachers t where t.employee_id = 'EMP001'
on conflict (name) do nothing;

-- Student record
insert into students (user_id, class_id, name, roll_number, class_label, section, date_of_birth, gender, phone, emergency_contact)
select p.id, c.id, 'Alex Carter', 'R001', '10', 'A', '2009-05-14', 'Male', '9000000002', '9000000003'
from profiles p, classes c where p.email = 'student@example.com' and c.name = '10-A'
on conflict (roll_number) do nothing;

-- Parent -> student link
insert into parent_students (parent_id, student_id, relationship)
select p.id, s.id, 'Father' from profiles p, students s
where p.email = 'parent@example.com' and s.roll_number = 'R001'
on conflict do nothing;

-- Last 5 days of attendance
insert into attendance (student_id, date, status, marked_by)
select s.id, current_date - g, (array['Present','Present','Late','Present','Absent'])[g + 1]::attendance_status, a.id
from students s, profiles a, generate_series(0, 4) g
where s.roll_number = 'R001' and a.email = 'teacher@example.com'
on conflict (student_id, date) do nothing;

-- Grades
insert into grades (student_id, teacher_id, subject, marks, max_marks, exam_type, exam_date, semester)
select s.id, t.id, v.subject, v.marks, 100, v.etype::exam_type, v.edate::date, 'First'::semester_type
from students s, teachers t,
     (values ('Mathematics', 88, 'Unit Test',  '2026-09-10'),
             ('Mathematics', 92, 'Mid Term',   '2026-10-15'),
             ('Mathematics', 85, 'Assignment', '2026-11-05')) as v(subject, marks, etype, edate)
where s.roll_number = 'R001' and t.employee_id = 'EMP001'
on conflict do nothing;

-- Notices
insert into notices (created_by, title, description, priority, target_audience, is_published, published_at)
select a.id, v.title, v.descr, v.prio::notice_priority, 'All'::notice_audience, true, now()
from profiles a,
     (values ('Annual Day Celebration', 'Annual Day will be held on 15 January. All students must attend.', 'High'),
             ('Winter Break Schedule',  'School remains closed from 24 Dec to 1 Jan.', 'Medium')) as v(title, descr, prio)
where a.email = 'admin@example.com'
  and not exists (select 1 from notices n where n.title = v.title);

-- Login fix: Supabase Auth fails ("Database error querying schema") if any of these
-- token columns is NULL on a manually inserted user. Normalise them to ''.
update auth.users set
  confirmation_token         = coalesce(confirmation_token, ''),
  recovery_token             = coalesce(recovery_token, ''),
  email_change_token_new     = coalesce(email_change_token_new, ''),
  email_change_token_current = coalesce(email_change_token_current, ''),
  email_change               = coalesce(email_change, ''),
  phone_change               = coalesce(phone_change, ''),
  phone_change_token         = coalesce(phone_change_token, ''),
  reauthentication_token     = coalesce(reauthentication_token, '')
where email in ('admin@example.com','teacher@example.com','student@example.com','parent@example.com');
