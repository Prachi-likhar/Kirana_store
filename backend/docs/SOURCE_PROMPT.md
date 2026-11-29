# SOURCE PROMPT (original product requirement)

> STACK OVERRIDE (this supersedes the "Stack (fixed)" line in the original text below):
> - Backend: Node.js + Express, plain JavaScript (ES modules), PostgreSQL 16, Docker Compose
> - Web: React + TypeScript (Vite), Tailwind, Recharts, react-i18next
> - Mobile app: React Native + TypeScript (Expo)
> - Everything else (voice flow, intents, finance rules, payroll, error matrix, schema, tests, seed) is unchanged.
> - Wherever the original says "Next.js", "next-intl", "FastAPI", "SQLAlchemy" or "Alembic", read it as the override above
>   (next-intl -> react-i18next, SQLAlchemy/Alembic -> Knex + migrations).

Role: Senior full-stack engineer. Build the complete working app in one pass: inventory, Khata (udhar), employees/payroll, expenses, finance and AI insights, driven by a voice and text assistant. Output every file in full. No placeholders, "TODO" or dummy data. Pin dependency versions. Mentally compile each file, checking that imports, types and routes match. End with a run checklist (docker compose up, migrate, seed, test).

Stack (fixed, ORIGINAL - see override above): Next.js 14 (App Router) + TypeScript + Tailwind + Recharts + next-intl; FastAPI + SQLAlchemy 2 + Alembic; PostgreSQL 16; JWT auth; Docker Compose. Anthropic API for JSON-only LLM output. STT and TTS behind provider interfaces.

Output order: architecture + folder tree, DB schema/migrations, backend, frontend, seed data and tests, README.

## 1. Users
Owner: Kirana owner in a Tier 2/3 town, age 30-60, low tech literacy, mid-range Android phone, noisy shop, busy hands. Hindi default.
Employee: Sees only their own attendance, leave, salary, advances and deductions. Never sees other staff finances or business analytics.
Languages: Hindi (default), Hinglish, English, Marathi, Gujarati, Bengali, Tamil, Telugu. They code-switch mid-sentence ("Kal 20 kilo chawal aaya aur aaj 5 kilo bik gaya"), use Devanagari or Roman script, nicknames ("maggi") and number words ("paanch", "dedh", "dhai").
Tenancy: shop_id on every table and query. Role check on every endpoint and voice command.

## 2. Voice Flow
Tap: A large mic button is fixed on every screen. Tap to start; tap again or 1.5 s silence to stop. Pulsing ring, waveform, "सुन रहा हूँ…".
Transcribe: The client records audio (browser MediaRecorder / mobile recorder) and posts it to /voice/transcribe. The STT adapter returns text only, shown as an editable transcript.
Interpret: The LLM returns {operations:[{intent, entities{product,qty,unit,person,amount,date}, confidence, ambiguities[]}]}, supporting multiple operations per sentence.
Validate: The backend checks schema, product/person matches, stock (never negative), role and idempotency key.
Confirm: A card summarises the operations and TTS reads it aloud: "चावल 20 किलो आया, चावल 5 किलो बिका। ठीक है?" Buttons: ✅ हाँ / ✏️ बदलें / ❌ रद्द. Read-only queries skip confirmation. Every write requires it.
Execute: One DB transaction writes the record, ledger and audit_log. Reply: "हो गया। चावल का स्टॉक अब 45 किलो है।" Undo for 60 s via a reversing entry, never deletion.
Query: "Rajesh ka kitna udhar baki hai?" gets a spoken answer plus a table or chart, from recorded data only.

Intents: stock_in, sale, stock_query, add_product, khata_credit, khata_payment, supplier_payment, balance_query, expense_add, attendance_mark, salary_query, report_query, reorder_suggestion.

## 3. When Things Go Wrong
| Situation | Behaviour |
|---|---|
| Noise, silence, empty transcript | "आवाज़ साफ़ नहीं आई, दोबारा बोलिए". Retry button, typing fallback, browser noise suppression on. |
| Accent or low confidence | Editable transcript. Never auto-execute below 0.8 confidence. |
| Mixed languages | Preserve product names, numbers, units, dates exactly. Reply in preferred language. |
| Misheard product ("chini"/"chana") | Fuzzy and alias match. If close, ask "चीनी या चना?" with tappable options. |
| Vague quantity ("kuch packet") | Ask for the value. Never guess. |
| Similar names | List with mobile last-4 digits; user picks. |
| Unknown product or person | Offer to create, with confirmation. |
| Sale exceeds stock | Block, show stock, ask to adjust. |
| Duplicate command | Idempotency key plus 2-minute same-content check; warn before re-adding. |
| Relative dates ("kal") | Resolve in shop timezone; show date on the card. |
| Mic denied, offline, STT/LLM failure | Plain error, keep the input, fall back to text chat. |
| Employee restricted command | Polite refusal, no data leaked. |

## 4. Build Detail
Speech: SpeechProvider interface (transcribe_file, transcribe_stream, supported_languages) with Whisper (default, Hindi hint) and one cloud adapter, chosen by env var. STT transcribes; the LLM interprets; the backend validates and executes. Architecture doc includes a provider comparison (accuracy, latency under 2 s, cost, hosting).
Schema: shops, users, employees, attendance, leave_requests, leave_balances, salary_structures, salary_payments, salary_advances, products, stock_transactions, sales, purchases, customers, suppliers, customer_ledger, supplier_ledger, payments, expenses, notifications, notification_preferences, user_language_preferences, voice_commands (transcript, json, status, idempotency_key), audit_log. Foreign keys, indexes, CHECK constraints.
Finance rules: Credit sales are revenue, not cash. Repayments reduce receivables only. Supplier payments reduce payables only. Gross profit uses actual COGS; net profit subtracts expenses and salaries. No double counting. Label estimates separately from actuals. Refuse forecasts with under 30 days of data.
Payroll: Owner-configured policy only (monthly or daily wage, paid/unpaid leave, advances, deductions, bonus), with full calculation breakdown.
Alerts: Low/out of stock, expiry, slow/fast moving, overdue udhar, with configurable thresholds.
UI: Mobile-first, large buttons, i18n JSON per language, Hindi default, mic prominent. Pages: Dashboard, Inventory, Sales, Purchases, Khata, Employees, Finance, Insights, Notifications, Assistant, Settings.
Tests: 100+ utterances (Hindi, Hinglish, regional; multi-operation, ambiguous, noisy). Unit tests for finance, permissions, tenant isolation, idempotency.
Seed: One shop, 40 products, 3 customers (two named Ramesh), 2 suppliers, 2 employees, 90 days of sales.

Deliver: All files, .env.example, docker-compose.yml, README, and a self-review listing assumptions.
