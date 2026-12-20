-- Table privileges for the Supabase API roles. RLS policies decide which rows are visible,
-- but the role still needs base privileges; without them sign-in works and then every
-- query fails with "permission denied for table ...".
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;
alter default privileges in schema public grant select, insert, update, delete on tables to authenticated;
alter default privileges in schema public grant usage, select on sequences to authenticated;
