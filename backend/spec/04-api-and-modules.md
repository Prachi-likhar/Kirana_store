# 04 API and modules
Implement every endpoint in `docs/API_CONTRACT.md` exactly (paths, camelCase, envelope, error codes). Build per module in this order: auth, settings, products(+aliases/search), stock, customers+khata, suppliers, purchases, sales, expenses, employees/attendance/leave, payroll, finance, insights, alerts/notifications, voice.
Module rules:
- Writes: `withTransaction(async trx => {...})`; inside write domain row + ledger/stock rows + `audit_log`. Roll back everything on error.
- Sales: lines decrement stock via `stock_transactions(type='out')`. Block when stock would go negative -> INSUFFICIENT_STOCK with `details:{productId, available, requested}`. `credit` sales require `customerId` and write `customer_ledger(+total)` (no payment row). `cash/upi` write `payments(in)`. COGS = qty * unit_cost at sale time (use weighted-average cost maintained per product, document the choice).
- Reversal (`/sales/:id/reverse`, voice undo): sets status `reversed`, inserts opposite stock/ledger/payment rows, links `reverses_id`. Never DELETE/UPDATE financial rows.
- Pagination: `page`, `limit<=100`, response `meta`.
- Fuzzy product search: normalise (lowercase, strip matras/diacritics for matching, transliterate Devanagari <-> Roman via a small mapping table you build in `lib/text.js`), then pg_trgm `similarity` + alias exact match. Return top 5 with score.
- Every list endpoint supports `from/to` date filters where meaningful and is shop-scoped.
