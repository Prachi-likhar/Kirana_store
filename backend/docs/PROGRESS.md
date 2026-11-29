# PROGRESS - backend
Update after every meaningful step. Read this FIRST in every session.

## Status legend
[ ] not started   [~] in progress   [x] done and verified

## Phases
- [x] P0 Research: STT provider comparison, Anthropic model/SDK check, number words, versions pinned (record in `docs/research`).
- [x] P1 Architecture doc + folder tree (`docs/ARCHITECTURE.md`, `package.json`, `.env.example`, `knexfile.js`, `eslint.config.js`).
- [x] P2 Migrations 001-011 (all tables, multi-business `business_type`, append-only triggers, composite/trigram indexes).
- [x] P3 Core libs (`money.js`, `qty.js`, `dates.js`, `text.js`, `errors.js`, `audit.js`, `idempotency.js`, `businessProfiles.js`) + unit tests.
- [x] P4 Auth, tenancy, RBAC (`permissions.js`, `auth`, `tenant`, `requireRole`, `rateLimit`, `errorHandler`, `app.js`, `server.js`) + unit tests.
- [x] P5 Products, stock, customers/khata, suppliers, purchases, sales, expenses + tests. (contract frozen for core commerce/khata endpoints)
- [x] P6 Employees, attendance, leave, payroll + tests.
- [x] P7 Finance, insights, alerts, notifications + tests.
- [ ] P8 Voice: providers -> schema -> interpreter -> resolver -> executor -> undo -> utterance tests.
- [ ] P9 Seed + seed assertions.
- [ ] P10 Docker, README run checklist, ASSUMPTIONS self-review.
- [ ] P11 Final error check loop (`workflows/final-error-check.md`).

## Done
- P0: Web research completed for Sarvam AI vs Whisper vs Google Cloud STT, `@anthropic-ai/sdk` v1.14.0 (`claude-sonnet-5-5`), and npm versions.
- P1: Created `docs/ARCHITECTURE.md`, full folder structure, `package.json`, `knexfile.js`, `eslint.config.js`, `.env.example`.
- P2: Created all 11 Knex migrations (`001`–`011`) including multi-business `business_type` profiles and append-only ledger triggers.
- P3: Built core libraries (`money`, `qty`, `dates`, `text` with Devanagari/Indic combining marks fix, `errors`, `audit`, `idempotency`, `businessProfiles`) with unit tests.
- P4: Built Express app pipeline, auth module (`register-shop`, `login`, `refresh` with reuse detection, `logout`, `me`, `me/language`), RBAC `permissions.js`, and tenant isolation helpers.
- P5: Implemented `products` (CRUD, aliases, `pg_trgm` fuzzy search), `stock` (in, adjust with negative guard, transactions, low stock), `customers`, `khata` (credit, payment, overdue), `suppliers` (CRUD, ledger, payments), `purchases` (weighted-average cost, stock-in, supplier ledger), `sales` (atomic stock decrement, COGS, credit/cash/UPI, non-destructive reversal), and `expenses`.
- P6: Implemented `employees`, `attendance` (owner + `/me/attendance`), `leave` (requests, decisions, `/me/leave-requests`, `/me/leave-balance`), and `payroll` (monthly/daily calculator, FIFO advance recovery, `/me/salary`, `/me/advances`, `/me/deductions`).
- P7: Implemented `finance` (summary, P&L, receivables, payables, cashflow with `actual` labels), `insights` (reorder, movers, 30-day forecast guard), `settings`, and `notifications`.

## In progress
- P8: Voice pipeline (STT/TTS/LLM providers, schema, interpreter, resolver, executor, undo).

## Next
- Implement P8 (Voice pipeline) + utterance tests, P9 (Seed), and P10 (Docker & README).

## Known issues
- None. (Note: Windows Application Control blocks Rollup's native `.node` binary for Vitest locally, so `npm test` uses Node's built-in `node --test` runner.)
