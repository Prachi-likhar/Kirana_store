# 02 Database (PostgreSQL 16, Knex migrations)
Conventions: snake_case; PK `id uuid default gen_random_uuid()` (enable `pgcrypto`); `shop_id uuid not null references shops(id)` on EVERY table except `shops`; `created_at/updated_at timestamptz default now()`; money `bigint` paise with `CHECK (>= 0)` unless a signed ledger; quantity `numeric(14,3)`; enums via CHECK on text (easier to migrate).
Index rule: every table gets `(shop_id, ...)` composite indexes matching its main query; unique constraints include shop_id.

## Tables (all required, with FKs, indexes, CHECKs)
- shops(id, name, owner_user_id?, business_type CHECK in ('kirana','retail','wholesale','pharmacy','apparel','electronics','hardware','services','general') default 'general', timezone default 'Asia/Kolkata', default_language default 'hi', settings jsonb default '{}')
- users(id, shop_id, name, phone, pin_hash, role CHECK in (owner,employee), is_active, UNIQUE(phone) globally or (shop_id,phone) - decide, log in decisions.md)
- user_language_preferences(user_id pk/fk, language CHECK in (hi,hinglish,en,mr,gu,bn,ta,te), tts_enabled bool)
- employees(id, shop_id, user_id fk unique, name, phone, joined_on, is_active)
- salary_structures(id, shop_id, employee_id, wage_type CHECK in (monthly,daily), base_paise, paid_leave_per_month int, deduction_rules jsonb, bonus_rules jsonb, effective_from date, effective_to date null)  -- EXCLUDE/unique so only one active per employee
- attendance(id, shop_id, employee_id, date, status CHECK in (present,absent,half_day,paid_leave,unpaid_leave), marked_by, UNIQUE(shop_id,employee_id,date))
- leave_requests(id, shop_id, employee_id, from_date, to_date, reason, status CHECK in (pending,approved,rejected), decided_by, CHECK(to_date>=from_date))
- leave_balances(id, shop_id, employee_id, year, paid_total numeric(5,1), paid_used numeric(5,1), CHECK(paid_used<=paid_total))
- salary_advances(id, shop_id, employee_id, amount_paise CHECK>0, given_on, recovered_paise default 0 CHECK(recovered_paise<=amount_paise), note)
- salary_payments(id, shop_id, employee_id, period_month date, gross_paise, deductions_paise, advances_recovered_paise, bonus_paise, net_paise, breakdown jsonb not null, paid_on, UNIQUE(shop_id,employee_id,period_month))
- products(id, shop_id, name, name_normalized, unit, sku?, barcode?, mrp_paise, sell_price_paise, cost_price_paise, reorder_level numeric, expiry_tracking bool, is_active)  + `product_aliases(id, shop_id, product_id, alias, alias_normalized, UNIQUE(shop_id,alias_normalized))`; trigram index (pg_trgm) on name_normalized/alias_normalized.
- stock_transactions(id, shop_id, product_id, type CHECK in (in,out,adjust,reversal), qty numeric(14,3) signed, unit_cost_paise, ref_type, ref_id, batch_expiry date null, reverses_id uuid null references stock_transactions(id), created_by) -- stock on hand = SUM(qty); a trigger or service check ensures SUM never goes < 0.
- customers(id, shop_id, name, name_normalized, phone, phone_last4 generated, credit_limit_paise, is_active)
- suppliers(id, shop_id, name, phone, ...)
- sales(id, shop_id, customer_id null, sale_date, payment_mode CHECK in (cash,upi,credit), total_paise, cogs_paise, status CHECK in (active,reversed)) + sale_lines(id, shop_id, sale_id, product_id, qty, unit_price_paise, unit_cost_paise)
- purchases(id, shop_id, supplier_id, purchase_date, total_paise, paid_paise, status) + purchase_lines
- customer_ledger(id, shop_id, customer_id, entry_type CHECK in (credit_sale,payment,reversal), amount_paise signed (+ owed, - paid), ref_type, ref_id, entry_date, note)  -- receivable = SUM(amount_paise)
- supplier_ledger(id, shop_id, supplier_id, entry_type CHECK in (purchase,payment,reversal), amount_paise signed, ...)  -- payable = SUM
- payments(id, shop_id, direction CHECK in (in,out), party_type CHECK in (customer,supplier,salary,expense), party_id, mode CHECK in (cash,upi,bank), amount_paise CHECK>0, paid_on, ref_type, ref_id)  -- the only cash-movement table
- expenses(id, shop_id, category, amount_paise CHECK>0, expense_date, paid_mode, note, status active|reversed)
- notifications(id, shop_id, user_id null, type, title_key, payload jsonb, read_at, created_at) ; notification_preferences(user_id, type, enabled, channel)
- voice_commands(id, shop_id, user_id, transcript, interpreted_json jsonb, status CHECK in (received,interpreted,needs_clarification,awaiting_confirmation,executed,cancelled,rejected,failed,undone), idempotency_key text, content_hash text, executed_at, undo_until timestamptz, result_json jsonb, UNIQUE(shop_id, idempotency_key))  index (shop_id,user_id,content_hash,created_at)
- audit_log(id, shop_id, user_id, action, entity_type, entity_id, before jsonb, after jsonb, voice_command_id null, at) -- append-only: add a trigger that blocks UPDATE/DELETE.
- refresh_tokens(id, user_id, token_hash, expires_at, revoked_at)
Add `ledger_no_update` triggers on customer_ledger, supplier_ledger, stock_transactions, payments, audit_log to forbid UPDATE/DELETE (append-only).

## Migration files (one per concern, run in order)
001_extensions_shops_users, 002_products_stock, 003_customers_suppliers_ledgers, 004_sales_purchases_payments, 005_expenses, 006_employees_attendance_leave, 007_payroll, 008_notifications_prefs, 009_voice_audit, 010_triggers_append_only, 011_indexes. Every migration has working `up` AND `down`.
