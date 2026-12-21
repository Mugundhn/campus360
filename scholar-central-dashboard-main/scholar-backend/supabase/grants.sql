-- Table privileges for the Supabase API roles. RLS policies decide which rows are visible,
-- but the role still needs base privileges; without them sign-in works and then every
-- query fails with "permission denied for table ...".
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;
alter default privileges in schema public grant select, insert, update, delete on tables to authenticated;
alter default privileges in schema public grant usage, select on sequences to authenticated;

-- Smart cards: keep reader key hashes unreadable and tap events write-protected even if this
-- file is re-run after the smart-cards migration (taps are written only by record_tap()).
do $$ begin
  if to_regclass('public.readers') is not null then
    revoke select, insert, update on public.readers from authenticated;
    grant select (id, name, kind, location, is_active, last_seen_at, created_at, updated_at) on public.readers to authenticated;
    grant update (name, kind, location, is_active) on public.readers to authenticated;
    revoke insert, update, delete on public.tap_events from authenticated;
  end if;
  if to_regclass('public.transport_boardings') is not null then
    grant select (vehicle_id) on public.readers to authenticated;
    grant update (vehicle_id) on public.readers to authenticated;
    revoke insert, update, delete on public.transport_boardings, public.vehicle_positions from authenticated;
  end if;
  if to_regclass('public.merchant_txns') is not null then
    grant select (merchant_id) on public.readers to authenticated;
    grant update (merchant_id) on public.readers to authenticated;
    revoke insert, update, delete on public.merchants, public.merchant_terms, public.merchant_txns, public.merchant_settlements from authenticated;
  end if;
  if to_regclass('public.stop_alerts_sent') is not null then
    revoke all on public.stop_alerts_sent from authenticated;
  end if;
  if to_regclass('public.wallets') is not null then
    revoke insert, update, delete on public.wallets, public.wallet_ledger, public.canteen_orders, public.canteen_order_items from authenticated;
  end if;
end $$;
