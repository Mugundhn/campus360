-- Phase 4: library by card (issue / return at the desk) and a one-call campus overview for the admin dashboard.

-- ------------------------------------------------------------ library desk
-- Scan the student's card and the book (id or ISBN). If the student has this book out, it is returned;
-- otherwise it is issued for 14 days. Returns {ok, result, message, action, fine}; normal declines never raise.
create or replace function public.library_scan(p_reader bigint, p_uid text, p_book text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare r readers%rowtype; c cards%rowtype; s students%rowtype; b books%rowtype; l book_loans%rowtype; uid_ text := upper(trim(p_uid));
  admin_id uuid; active int; msg text;
begin
  select * into r from readers where id = p_reader;
  if not found or not r.is_active or r.kind <> 'Library' then return jsonb_build_object('ok', false, 'result', 'Reader unavailable', 'message', 'This is not an active library reader'); end if;
  select * into c from cards where uid = uid_;
  if not found then return jsonb_build_object('ok', false, 'result', 'Unknown card', 'message', 'Card not recognised'); end if;
  select * into s from students where id = c.student_id;
  if c.status <> 'Active' then return jsonb_build_object('ok', false, 'result', 'Blocked', 'message', 'Card is ' || lower(c.status)); end if;
  if not s.is_active then return jsonb_build_object('ok', false, 'result', 'Inactive student', 'message', 'Student is not active'); end if;
  if s.user_id is null then return jsonb_build_object('ok', false, 'result', 'No account', 'message', 'Student has no login account, so cannot borrow'); end if;

  select * into b from books where id::text = trim(p_book) or isbn = trim(p_book) order by (isbn = trim(p_book)) desc limit 1;
  if not found then return jsonb_build_object('ok', false, 'result', 'Book not found', 'message', 'No book matches that code'); end if;
  admin_id := coalesce(r.created_by, (select id from profiles where role = 'Admin' and is_active order by created_at limit 1));

  select * into l from book_loans where borrower_id = s.user_id and book_id = b.id and returned_on is null order by id limit 1 for update;
  if found then
    update book_loans set returned_on = current_date where id = l.id returning * into l;
    msg := 'Returned "' || b.title || '"' || case when l.fine > 0 then '. Fine ' || fmt_money(l.fine) else '' end;
    perform family_alert(s.id, 'Book returned: ' || b.title, case when l.fine > 0 then 'Returned late. Fine ' || fmt_money(l.fine) || ' is due at the library.' else 'Returned on time. Thank you.' end);
    insert into tap_events (reader_id, card_uid, card_id, student_id, result) values (r.id, uid_, c.id, s.id, 'Accepted') on conflict do nothing;
    update readers set last_seen_at = now() where id = r.id;
    return jsonb_build_object('ok', true, 'result', 'Accepted', 'action', 'Returned', 'message', msg, 'fine', l.fine);
  end if;

  if exists (select 1 from book_loans where borrower_id = s.user_id and returned_on is null and due_date < current_date) then
    return jsonb_build_object('ok', false, 'result', 'Overdue books', 'message', 'Return overdue books before borrowing');
  end if;
  select count(*) into active from book_loans where borrower_id = s.user_id and returned_on is null;
  if active >= 3 then return jsonb_build_object('ok', false, 'result', 'Limit reached', 'message', 'Already has 3 books out'); end if;
  if b.copies_available < 1 then return jsonb_build_object('ok', false, 'result', 'Not available', 'message', 'No copies of "' || b.title || '" are available'); end if;

  insert into book_loans (book_id, borrower_id, due_date, issued_by) values (b.id, s.user_id, current_date + 14, admin_id) returning * into l;
  insert into tap_events (reader_id, card_uid, card_id, student_id, result) values (r.id, uid_, c.id, s.id, 'Accepted') on conflict do nothing;
  update readers set last_seen_at = now() where id = r.id;
  return jsonb_build_object('ok', true, 'result', 'Accepted', 'action', 'Issued', 'message', 'Issued "' || b.title || '", due ' || to_char(l.due_date, 'DD Mon'), 'due', l.due_date);
end $$;
revoke execute on function public.library_scan(bigint, text, text) from public, anon, authenticated;

-- Hardware / kiosk path: authenticated by the library reader's key.
create or replace function public.process_library(p_reader_key text, p_card_uid text, p_book text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare rid bigint;
begin
  select id into rid from readers where api_key_hash = hash_key(coalesce(p_reader_key, ''));
  if rid is null then raise exception 'Invalid reader key'; end if;
  return library_scan(rid, p_card_uid, p_book);
end $$;
grant execute on function public.process_library(text, text, text) to anon, authenticated;

create or replace function public.library_desk(p_reader bigint, p_card_uid text, p_book text) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if current_role_name() <> 'Admin' then raise exception 'Only an admin can use the library desk'; end if;
  return library_scan(p_reader, p_card_uid, p_book);
end $$;
revoke execute on function public.library_desk(bigint, text, text) from public, anon;
grant execute on function public.library_desk(bigint, text, text) to authenticated;

-- ---------------------------------------------------------- campus overview
create or replace function public.campus_overview() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare d timestamptz := campus_day_start(); res jsonb;
begin
  if current_role_name() <> 'Admin' then raise exception 'Only an admin can view the campus overview'; end if;
  select jsonb_build_object(
    'fees_collected_month', coalesce((select sum(amount) from fee_payments where paid_on >= date_trunc('month', current_date)), 0),
    'fees_overdue', coalesce((select sum(i.amount - coalesce(p.paid, 0)) from fee_invoices i
        left join (select invoice_id, sum(amount) paid from fee_payments group by invoice_id) p on p.invoice_id = i.id
        where i.due_date < current_date and i.amount > coalesce(p.paid, 0)), 0),
    'fees_overdue_students', (select count(distinct i.student_id) from fee_invoices i
        left join (select invoice_id, sum(amount) paid from fee_payments group by invoice_id) p on p.invoice_id = i.id
        where i.due_date < current_date and i.amount > coalesce(p.paid, 0)),
    'buses_active', (select count(*) from transport_vehicles where status = 'Active'),
    'buses_live', (select count(*) from (select distinct on (vehicle_id) vehicle_id, recorded_at from vehicle_positions order by vehicle_id, recorded_at desc) x where recorded_at > now() - interval '5 minutes'),
    'students_on_bus', coalesce((select sum(onboard) from vehicle_onboard), 0),
    'canteen_orders_today', (select count(*) from canteen_orders where created_at >= d and not refunded),
    'canteen_sales_today', coalesce((select sum(total) from canteen_orders where created_at >= d and not refunded), 0),
    'wallet_balance_total', coalesce((select sum(balance) from wallets), 0),
    'taps_today', (select count(*) from tap_events where tapped_at >= d),
    'taps_rejected_today', (select count(*) from tap_events where tapped_at >= d and result <> 'Accepted'),
    'cards_active', (select count(*) from cards where status = 'Active'),
    'students_active', (select count(*) from students where is_active),
    'loans_out', (select count(*) from book_loans where returned_on is null),
    'loans_overdue', (select count(*) from book_loans where returned_on is null and due_date < current_date)
  ) into res;
  return res;
end $$;
revoke execute on function public.campus_overview() from public, anon;
grant execute on function public.campus_overview() to authenticated;
