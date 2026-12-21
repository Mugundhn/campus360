# Campus360 — Roadmap: "One Card. One Campus. Everything Connected."

## Where we are (from the repo)

Supabase + React stack (`scholar-central-dashboard-main/`). Already built, on Supabase, with role dashboards (admin / teacher / student / parent) and alerts via `notifications`:

| Infographic panel | Status |
|---|---|
| 6 Campus Management (attendance, fees, bus in one platform) | Largely there: students, teachers, classes, grades, notices, leave, labs/inventory, timetable, assignments, payroll/analytics pages |
| 7 Library & Fees | Done: books/loans/fines, fee invoices/payments/receipts/reminders |
| 5 Tap & Go bus | Partial: vehicles, routes, stops, rider assignment. **No boarding events, no live GPS** |
| 3 RFID attendance | Partial: `attendance` table + QR check-in pages. **No card/reader input** |
| 8 Parent & teacher connect | Partial: `notifications` + parent portal. **No push, no spending limits** |
| 2 Smart Card, 4 Wallet & Canteen, 9 Merchant network | **Not started** (no card, wallet, canteen, merchant tables) |

## Guiding idea

Make the **card identity + a tap event** the single backbone. Every service (attendance, bus, library, canteen, merchant) is just a *reader* that sends `(card, reader, time)` to one ingest endpoint, which writes a domain event and fires parent alerts. Build that once, then each panel becomes a thin consumer.

## Phase 1 — Smart Card foundation (2–3 wks)

- Tables: `cards` (uid, student_id, status: active/blocked/lost, issued_at), `readers` (id, kind: gate/bus/canteen/library/merchant, location, api_key_hash), `tap_events` (card, reader, ts, result, raw).
- Edge Function `tap-ingest`: authenticates reader, resolves card → student, dispatches by `reader.kind`, idempotent on (reader, card, ts bucket).
- Admin UI: issue / replace / block card, reader registry, tap log. Student "My Card" view (status, block-if-lost).
- Reuse existing `QREntryManagement` as a fallback "virtual reader" so everything is testable with no hardware. QR/NFC-on-phone stays as a backup path.
- Decide hardware early: NFC/RFID reader model (e.g. ESP32 + PN532 or off-the-shelf Android POS), card format (MIFARE; store only UID → never balances on card).

## Phase 2 — RFID attendance + bus Tap & Go (2–3 wks)

- Gate reader writes to existing `attendance` (source = `card`), late/absent rules, instant parent alert via existing notifications.
- Bus reader: `transport_boardings` (student, vehicle, route, stop, boarded/alighted, ts). Wrong-bus and not-assigned-rider alerts; seat count live vs. existing seat limits.
- Live GPS: `vehicle_positions` (vehicle, lat, lng, speed, ts) via Supabase Realtime; driver phone app or tracker posts positions. Map in parent/student transport pages (Leaflet/OpenStreetMap, free). "Boarded 3:15 PM" and "approaching your stop" alerts.

## Phase 3 — Smart Wallet & Canteen (3–4 wks) — the big one

Money must be a **ledger**, not a mutable balance.
- Tables: `wallets` (student), `wallet_ledger` (append-only: top-up, purchase, refund, adjustment; amount, balance_after, ref), `spending_limits` (daily/per-txn, blocked categories), `canteen_items`, `canteen_orders`.
- Purchase = one Postgres function (`wallet_spend`) in a transaction: check card active, balance, limits; insert ledger; return result. RLS: students/parents read only their own; no direct writes from clients.
- Parent controls: set daily limit, pause wallet, low-balance alert, real-time "₹45 spent at Canteen" alert.
- Top-up: parent pays via payment gateway (Razorpay/UPI) — webhook credits ledger. Reuse fees receipt/reminder code. Reconciliation report for admin.
- Canteen POS screen (tablet web page): tap card, pick items, confirm. Offline queue with later sync for flaky Wi‑Fi.
- Compliance check before launch: holding student money may need a licensed PPI/payment partner in India — **confirm with legal; consider gateway-held funds** instead of Campus360 holding balances.

## Phase 4 — Library by card + unified experience (1–2 wks)

- Library reader kind: tap to issue/return against existing `book_loans` (limits and fines already enforced).
- Single "Fees Paid ₹5,000" style summary on dashboards; unify alerts feed (attendance, bus, spend, library, fees) with per-parent preferences.
- Admin "Campus360 Dashboard" tiles from the infographic: Attendance %, Fees on track, Bus on time, Canteen live — built on the existing Analytics page.

## Phase 5 — Merchant Network (4+ wks, after wallet is proven)

- `merchants`, `merchant_offers` (e.g. 10% student discount), `merchant_settlements`.
- Merchant web POS / QR: same `wallet_spend` with merchant category; parent can allow/deny merchant spending separately.
- Onboarding flow, daily settlement report, commission model, merchant directory in student app.

## Cross-cutting

- **Security/privacy:** minors' data — RLS on every new table (match existing patterns in `grants.sql`), reader API keys hashed, audit log entries for card block/wallet adjustments (existing AuditLogs page), parental consent for location tracking.
- **Reliability:** idempotent tap ingest, offline readers, clear error tones/messages.
- **Mobile:** PWA first (parent alerts + live bus map), native only if push demands it. Push via web push/FCM.
- **Observability:** tap latency, failed-tap rate, wallet reconciliation job.
- **Pilot:** one class + one bus + one canteen counter before school-wide rollout.

## Suggested order & milestones

1. Cards + tap-ingest + virtual reader → demo end-to-end with phones.
2. Attendance + bus boarding + live map → "visible magic" for parents.
3. Wallet + canteen → revenue-relevant, needs legal/payment sign-off in parallel from day 1.
4. Library tap + unified dashboards.
5. Merchant network.

## Open decisions for you

1. Hardware: buy readers (which?) or start phone-NFC/QR only?
2. Wallet: hold balances ourselves vs. payment-partner-held (legal)?
3. GPS source: driver phone app vs. dedicated trackers?
4. Target pilot school/timeline?
