-- Campus360 / Scholar Central: Supabase (Postgres) schema
-- Auth is handled by Supabase Auth (auth.users); passwords are NOT stored here.
-- `profiles` replaces the old `users` table (same id as auth.users).

-- ------------------------------------------------------------------ enums
create type user_role       as enum ('Admin','Teacher','Student','Parent');
create type gender_type     as enum ('Male','Female','Other');
create type attendance_status as enum ('Present','Absent','Late','Half Day');
create type exam_type       as enum ('Mid Term','Final Term','Unit Test','Assignment','Project');
create type semester_type   as enum ('First','Second','Third','Fourth');
create type notice_priority as enum ('Low','Medium','High','Urgent');
create type notice_audience as enum ('All','Students','Teachers','Parents','Admin');

-- ------------------------------------------------------------ helpers
create or replace function set_updated_at() returns trigger
language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

-- ---------------------------------------------------------------- profiles
create table profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  name        varchar(100) not null check (char_length(name) >= 2),
  email       varchar(100) not null unique,
  role        user_role not null default 'Student',
  is_active   boolean not null default true,
  last_login  timestamptz,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Role lookup used by RLS policies (security definer avoids policy recursion)
create or replace function public.current_role_name() returns user_role
language sql stable security definer set search_path = public as $$
  select role from profiles where id = auth.uid()
$$;

-- Auto-create a profile when someone signs up (role comes from signup metadata,
-- defaults to Student; restrict privileged roles in your signup flow).
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, name, email, role)
  values (new.id,
          coalesce(new.raw_user_meta_data->>'name', split_part(new.email,'@',1)),
          new.email,
          'Student');
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------- teachers
create table teachers (
  id             bigint generated always as identity primary key,
  user_id        uuid not null unique references profiles(id) on delete cascade,
  name           varchar(100) not null,
  employee_id    varchar(20)  not null unique,
  subject        varchar(50)  not null,
  qualification  varchar(100),
  experience     int not null default 0 check (experience >= 0),
  phone          varchar(15),
  address        text,
  joining_date   date not null default current_date,
  is_active      boolean not null default true,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

-- ----------------------------------------------------------------- classes
create table classes (
  id            bigint generated always as identity primary key,
  teacher_id    bigint references teachers(id) on delete set null,
  name          varchar(20) not null unique,
  grade         int not null check (grade between 1 and 12),
  section       varchar(5) not null,
  capacity      int not null default 40 check (capacity between 1 and 100),
  academic_year varchar(9) not null default '2024-2025',
  is_active     boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index on classes(teacher_id);

-- ---------------------------------------------------------------- students
create table students (
  id                 bigint generated always as identity primary key,
  user_id            uuid not null unique references profiles(id) on delete cascade,
  class_id           bigint references classes(id) on delete set null,
  name               varchar(100) not null,
  roll_number        varchar(20)  not null unique,
  class_label        varchar(10)  not null,
  section            varchar(5)   not null,
  date_of_birth      date not null,
  gender             gender_type not null,
  address            text,
  phone              varchar(15),
  emergency_contact  varchar(15),
  is_active          boolean not null default true,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);
create index on students(class_id);

-- ------------------------------------------------------------ parent links
create table parent_students (
  parent_id     uuid   not null references profiles(id) on delete cascade,
  student_id    bigint not null references students(id) on delete cascade,
  relationship  varchar(20),
  primary key (parent_id, student_id)
);

-- -------------------------------------------------------------- attendance
create table attendance (
  id          bigint generated always as identity primary key,
  student_id  bigint not null references students(id) on delete cascade,
  date        date not null,
  status      attendance_status not null default 'Present',
  remarks     text,
  marked_by   uuid not null references profiles(id),
  marked_at   timestamptz not null default now(),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (student_id, date)
);
create index on attendance(date);

-- ------------------------------------------------------------------ grades
create table grades (
  id            bigint generated always as identity primary key,
  student_id    bigint not null references students(id) on delete cascade,
  teacher_id    bigint not null references teachers(id),
  subject       varchar(50) not null,
  marks         numeric(5,2) not null check (marks >= 0),
  max_marks     numeric(5,2) not null default 100 check (max_marks >= 1),
  exam_type     exam_type not null,
  exam_date     date not null,
  remarks       text,
  academic_year varchar(9) not null default '2024-2025',
  semester      semester_type,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  check (marks <= max_marks),
  unique (student_id, subject, exam_type, exam_date)
);
create index on grades(teacher_id);

-- ----------------------------------------------------------------- notices
create table notices (
  id               bigint generated always as identity primary key,
  created_by       uuid not null references profiles(id),
  title            varchar(200) not null check (char_length(title) >= 5),
  description      text not null,
  priority         notice_priority not null default 'Medium',
  target_audience  notice_audience not null default 'All',
  is_published     boolean not null default false,
  published_at     timestamptz,
  expires_at       timestamptz,
  attachments      jsonb not null default '[]',
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index on notices(is_published, published_at);

-- ------------------------------------------------- updated_at triggers
do $$
declare t text;
begin
  foreach t in array array['profiles','teachers','classes','students','attendance','grades','notices']
  loop
    execute format('create trigger set_updated_at before update on %I
                    for each row execute function set_updated_at()', t);
  end loop;
end $$;

-- ---------------------------------------------------- Row Level Security
alter table profiles        enable row level security;
alter table teachers        enable row level security;
alter table classes         enable row level security;
alter table students        enable row level security;
alter table parent_students enable row level security;
alter table attendance      enable row level security;
alter table grades          enable row level security;
alter table notices         enable row level security;

-- profiles
create policy "own profile or admin/teacher read" on profiles for select
  using (id = auth.uid() or current_role_name() in ('Admin','Teacher'));
create policy "admin manages profiles" on profiles for all
  using (current_role_name() = 'Admin') with check (current_role_name() = 'Admin');
create policy "update own profile" on profiles for update
  using (id = auth.uid()) with check (id = auth.uid() and role = current_role_name());

-- teachers / classes: any signed-in user reads, admin writes
create policy "read teachers" on teachers for select using (auth.uid() is not null);
create policy "admin writes teachers" on teachers for all
  using (current_role_name() = 'Admin') with check (current_role_name() = 'Admin');
create policy "read classes" on classes for select using (auth.uid() is not null);
create policy "admin writes classes" on classes for all
  using (current_role_name() = 'Admin') with check (current_role_name() = 'Admin');

-- students: self, own children, teachers, admin
create policy "read students" on students for select using (
  user_id = auth.uid()
  or current_role_name() in ('Admin','Teacher')
  or exists (select 1 from parent_students ps
             where ps.student_id = students.id and ps.parent_id = auth.uid()));
create policy "admin writes students" on students for all
  using (current_role_name() = 'Admin') with check (current_role_name() = 'Admin');

create policy "read parent links" on parent_students for select
  using (parent_id = auth.uid() or current_role_name() = 'Admin');
create policy "admin writes parent links" on parent_students for all
  using (current_role_name() = 'Admin') with check (current_role_name() = 'Admin');

-- attendance & grades: same visibility as students; teachers/admin write
create policy "read attendance" on attendance for select using (
  current_role_name() in ('Admin','Teacher')
  or exists (select 1 from students s where s.id = attendance.student_id and s.user_id = auth.uid())
  or exists (select 1 from parent_students ps where ps.student_id = attendance.student_id and ps.parent_id = auth.uid()));
create policy "staff write attendance" on attendance for all
  using (current_role_name() in ('Admin','Teacher'))
  with check (current_role_name() in ('Admin','Teacher'));

create policy "read grades" on grades for select using (
  current_role_name() in ('Admin','Teacher')
  or exists (select 1 from students s where s.id = grades.student_id and s.user_id = auth.uid())
  or exists (select 1 from parent_students ps where ps.student_id = grades.student_id and ps.parent_id = auth.uid()));
create policy "staff write grades" on grades for all
  using (current_role_name() in ('Admin','Teacher'))
  with check (current_role_name() in ('Admin','Teacher'));

-- notices: published ones visible to matching audience; staff manage
create policy "read notices" on notices for select using (
  current_role_name() in ('Admin','Teacher')
  or (is_published and (expires_at is null or expires_at > now())
      and (target_audience = 'All'
           or (target_audience = 'Students' and current_role_name() = 'Student')
           or (target_audience = 'Parents'  and current_role_name() = 'Parent'))));
create policy "staff write notices" on notices for all
  using (current_role_name() in ('Admin','Teacher'))
  with check (current_role_name() in ('Admin','Teacher'));
-- Table privileges for the Supabase API roles. RLS policies decide which rows are visible,
-- but the role still needs base privileges; without them sign-in works and then every
-- query fails with "permission denied for table ...".
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;
alter default privileges in schema public grant select, insert, update, delete on tables to authenticated;
alter default privileges in schema public grant usage, select on sequences to authenticated;
