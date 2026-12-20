-- Allow student/teacher records without a login (admin can add them before an account exists).
alter table students alter column user_id drop not null;
alter table teachers alter column user_id drop not null;
