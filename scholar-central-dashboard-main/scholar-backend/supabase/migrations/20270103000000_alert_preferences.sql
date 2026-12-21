-- Alert preferences: each user can mute whole categories of alerts. Safety alerts (absence, card
-- security, wrong bus) can never be muted. Works for every existing and future alert, because the
-- filter sits on the notifications table itself.

create or replace function public.alert_category(t notification_type, title text) returns text
language sql immutable as $$
  select case
    when t = 'Absence' then 'absence'
    when title like 'Smart card%' or title like 'Bus alert:%' then 'security'
    when title like '% reached school' then 'attendance'
    when title like '%boarded the bus' or title like '%got off the bus' or title like 'Transport%' then 'transport'
    when title like 'Book%' then 'library'
    when title like '%spent at%' or title like 'Wallet%' or title like 'Low wallet%' or title like '%declined' or title like 'Refund%' or title like 'Canteen%' or title like 'Merchant%' then 'wallet'
    when title like 'New fee due%' or title like 'Payment received%' or title ilike 'fee %' or title ilike '%fee reminder%' or title ilike '%fee overdue%' then 'fees'
    when t = 'Marks' or title like 'New assignment%' or title like 'Assignment graded%' then 'academic'
    when t = 'Leave' then 'leave'
    when title like 'Hostel%' then 'hostel'
    when t = 'Notice' then 'notices'
    else 'other'
  end
$$;

alter table notifications add column category varchar(20);
update notifications set category = alert_category(type, title) where category is null;
create index on notifications (user_id, category);

create table notification_prefs (
  user_id    uuid not null references profiles(id) on delete cascade,
  category   varchar(20) not null check (category in ('attendance','transport','wallet','library','fees','academic','leave','hostel','notices')),
  enabled    boolean not null default true,
  updated_at timestamptz not null default now(),
  primary key (user_id, category)
);

-- Tag every alert with its category and drop it if the recipient muted that category.
create or replace function public.apply_alert_prefs() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.category := coalesce(new.category, alert_category(new.type, new.title));
  if exists (select 1 from notification_prefs where user_id = new.user_id and category = new.category and not enabled) then
    return null;
  end if;
  return new;
end $$;
create trigger notifications_prefs before insert on notifications for each row execute function apply_alert_prefs();

alter table notification_prefs enable row level security;
grant select, insert, update, delete on notification_prefs to authenticated;
create policy "own prefs" on notification_prefs for all using (user_id = auth.uid()) with check (user_id = auth.uid());
