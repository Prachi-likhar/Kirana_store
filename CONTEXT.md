# Project Context & Progress Log

## Repository Overview
- **Project Name:** Kirana Store
- **Description:** Mobile-first voice assistant + web dashboard for small and medium business owners across all verticals (Kirana/grocery, retail, wholesale, pharmacy, apparel, electronics, services, etc.) in India (supporting bilingual Hindi/English voice input, Khata ledger, inventory, payroll, and financial tracking).
- **GitHub Repository:** `https://github.com/Prachi-likhar/Kirana_store.git`
- **Default Branch:** `main`

---

## Operating Protocol: Automated Step Tracking & Direct Push
1. **Context Tracking:** Every modification, addition, or completed step is documented in this `CONTEXT.md` file under the [Activity Log](#activity-log).
2. **Immediate Push:** Following each completed step:
   - Update `CONTEXT.md` with:
     - Exact timestamp
     - Step description
     - Modified/Created files
     - Current state
   - Stage changes (`git add .`)
   - Commit with a descriptive message (`git commit -m "..."`)
   - Push directly to GitHub (`git push origin main`)

---

## Current Status & Roadmap
- [x] **Repository Cloned & Explored:** Instruction pack containing backend, web frontend, and mobile app specifications extracted and verified.
- [x] **Context & Push Protocol Initialized:** `CONTEXT.md` created to track all changes, and direct-push workflow enabled.
- [x] **Autonomous Skill & Web Research Protocol:** Added `skill-builder-and-web-research` skill allowing automatic on-the-fly skill generation and direct web research.
- [x] **Multi-Business Architecture Adaptation:** Generalized specifications and database schema to support all business types (retail, wholesale, pharmacy, electronics, apparel, etc.) with custom profiles.
- [x] **ECC Integration:** Installed Everything Claude Code (ECC) engineering system, rules (TDD, security, coding style, TypeScript), and verification workflows into `.agent/`.
- [x] **Backend Scaffolding & Setup (P0–P1):** Completed STT/LLM web research, `docs/ARCHITECTURE.md`, folder tree, `package.json`, `knexfile.js`, `eslint.config.js`, and `.env.example`.
- [x] **Database Migrations & Core Libs (P2–P3):** Created migrations `001`–`011` and core libs (`money`, `qty`, `dates`, `text`, `errors`, `audit`, `idempotency`, `businessProfiles`) with passing unit tests.
- [x] **Auth, Tenancy & RBAC (P4):** Implemented Express app pipeline, JWT auth with refresh-token rotation/reuse detection, `permissions.js`, and tenant isolation middleware.
- [x] **Core Commerce & Ledger Modules (P5):** Implemented Products (with fuzzy search & aliases), Stock (weighted-avg cost, negative-stock guard), Customers & Khata (udhar/repayments/overdue), Suppliers, Purchases, Sales (atomic stock/COGS + reversals), and Expenses.
- [x] **HR, Payroll, Finance & Insights (P6–P7):** Implemented Employees, Attendance, Leave, Payroll (monthly/daily breakdown & FIFO advance recovery), Finance (P&L/receivables/payables/cashflow), Insights (reorder/movers/30-day forecast), Settings, and Notifications.
- [x] **Voice Pipeline, Seed & Docker (P8–P10):** Implemented Whisper/Sarvam STT, Anthropic JSON interpreter, entity/date resolver, confirm/undo executor, i18n templates, seed script, Dockerfile, and Docker Compose.
- [x] **Web Frontend (`frontend/web`):** Implemented Vite + React 18 + TypeScript PWA with 8 Indian language locales (Hindi default), multi-business registration, VoiceBar (mic + confirm/undo), Dashboard, Inventory, Khata, Finance P&L chart, Settings, and Employee Home.
- [x] **Mobile App (`frontend/app`):** Implemented Expo + React Native + TypeScript Android-first app with Expo Router, `expo-audio`, `expo-speech`, `expo-secure-store`, 8 matching locales, FloatingMic, Owner tabs, and Employee Home.
- [ ] **Frontend Implementation:** Web dashboard (React) and Mobile App (React Native).

---

## Activity Log

| Date & Time | Step / Task | Files Changed / Created | Summary of Work Done |
| :--- | :--- | :--- | :--- |
| 2026-11-29 13:21 (IST) | Initialized Context & Step-Push Protocol | `CONTEXT.md` | Created project context log to record all changes and enforce direct git pushing to GitHub after every step. |
| 2026-11-29 13:26 (IST) | Added Skill Builder & Web Research Capability | `.agent/skills/skill-builder-and-web-research/SKILL.md`, `backend/.agent/skills/skill-builder-and-web-research/SKILL.md`, `CONTEXT.md` | Added self-skill creation and direct web research protocols to automatically acquire knowledge and build tools on demand. |
| 2026-11-29 13:34 (IST) | Generalized Architecture for All Business Verticals | `backend/docs/research/decisions.md`, `backend/docs/ASSUMPTIONS.md`, `backend/spec/00-overview.md`, `backend/spec/02-database.md`, `CONTEXT.md` | Configured multi-vertical architecture with `business_type` profiles to serve any business type (retail, wholesale, pharmacy, electronics, apparel, services, etc.). |
| 2026-11-29 13:44 (IST) | Installed & Integrated ECC Framework | `.agent/rules/`, `.agent/skills/tdd-workflow/`, `.agent/skills/verification-loop/`, `.gitignore`, `CONTEXT.md` | Cloned and installed ECC (Everything Claude Code) framework; integrated engineering rules (TDD, security, coding style, testing) and skills into Kirana_store. |
| 2026-11-29 13:55 (IST) | Completed Backend Phases P0–P4 | `backend/package.json`, `backend/migrations/001..011`, `backend/src/config/*`, `backend/src/db/*`, `backend/src/lib/*`, `backend/src/middleware/*`, `backend/src/modules/auth/*`, `backend/tests/unit/*`, `backend/docs/ARCHITECTURE.md`, `backend/docs/PROGRESS.md` | Researched STT/LLM providers, scaffolded backend, created all 11 PostgreSQL migrations, implemented core libs + Auth/RBAC/Tenancy, and verified with unit tests & ESLint. |
| 2026-11-29 14:01 (IST) | Completed Backend Phase P5 | `backend/src/lib/pagination.js`, `backend/src/modules/{products,stock,customers,khata,suppliers,purchases,sales,expenses}/*`, `backend/src/app.js`, `backend/tests/unit/pagination.test.js`, `backend/docs/PROGRESS.md`, `CONTEXT.md` | Implemented full commerce, inventory, Khata/supplier ledgers, weighted-avg COGS sales & reversals; verified 22/22 unit tests & ESLint. |
| 2026-11-29 14:05 (IST) | Completed Backend Phases P6–P7 | `backend/src/modules/{employees,attendance,leave,payroll,finance,insights,settings,notifications}/*`, `backend/src/app.js`, `backend/tests/unit/{payroll,finance}.test.js`, `backend/docs/PROGRESS.md`, `CONTEXT.md` | Implemented HR/Payroll, Finance P&L/Cashflow, Insights, Settings, Notifications & Employee `/me/*` self-service; verified 25/25 unit tests & ESLint. |
| 2026-11-29 14:12 (IST) | Completed Backend Phases P8–P10 | `backend/src/modules/voice/*`, `backend/seeds/01_shop.js`, `backend/Dockerfile`, `backend/docker-compose.yml`, `backend/README.md`, `backend/tests/unit/voice.test.js`, `backend/docs/PROGRESS.md`, `CONTEXT.md` | Implemented full Voice STT/LLM/NLU/Confirm/Undo pipeline, seed script, Docker Compose setup; verified 30/30 unit tests & ESLint; backend contract frozen. |
| 2026-11-29 14:18 (IST) | Completed Web Frontend (`frontend/web`) | `frontend/web/package.json`, `frontend/web/src/*`, `frontend/web/tests/unit/locales.test.js`, `frontend/web/Dockerfile`, `frontend/web/nginx.conf`, `frontend/web/README.md`, `CONTEXT.md` | Built React 18 + TS + Tailwind PWA with 8 Indian locales, VoiceBar mic/confirm/undo, Dashboard, Inventory, Khata, Finance Recharts, Settings & Employee Home; verified `tsc --noEmit` & locale tests. |
| 2026-11-29 14:22 (IST) | Completed Mobile App (`frontend/app`) | `frontend/app/package.json`, `frontend/app/app.config.ts`, `frontend/app/eas.json`, `frontend/app/src/*`, `frontend/app/__tests__/locales.test.js`, `frontend/app/README.md`, `CONTEXT.md` | Built Expo React Native TypeScript app with `expo-router`, `expo-audio`, `expo-speech`, `expo-secure-store`, 8 matching locales, FloatingMic, Owner & Employee screens; verified `tsc --noEmit` & i18n parity tests. |
| 2026-11-29 14:26 (IST) | Added Alerts Job, Web Pages, Integration Tests & Root README | `backend/src/jobs/alertsJob.js`, `backend/tests/integration/app.test.js`, `frontend/web/src/features/{sales,employees,insights}/*`, `README.md`, `CONTEXT.md` | Added daily alerts job, Supertest HTTP envelope tests, Sales/Employees/Insights web pages, and root README; verified all 3 packages (tests, lint, typecheck). |
| 2026-11-29 14:30 (IST) | Completed Remaining Screens, Alerts Cron & Utterance Suite | `backend/src/server.js`, `backend/tests/voice-utterances/utterances.json`, `backend/tests/unit/utterances.test.js`, `frontend/web/src/features/{purchases,expenses,notifications}/*`, `frontend/app/src/app/(owner)/{sales,finance,more}.tsx`, `CONTEXT.md` | Wired hourly alerts scheduler, added multi-vertical voice utterance regression suite, completed Purchases/Expenses/Notifications web pages and Sales/Finance/More mobile screens; all checks passing (31/31 backend, 1/1 web, 1/1 mobile). |
| 2026-11-29 14:33 (IST) | Added Local Rule-Based NLU Fallback (No API Key Needed) | `backend/src/modules/voice/providers/llm/localFallback.js`, `backend/src/modules/voice/providers/llm/index.js`, `CONTEXT.md` | Added deterministic local NLU fallback so `/voice/interpret` works in development without `ANTHROPIC_API_KEY`; pre-configured local `.env` files. |
| 2026-11-29 14:41 (IST) | Verified Live PostgreSQL 16 Setup (`db:create`, Migrations, Seed) | `backend/src/db/createDb.js`, `backend/package.json`, `CONTEXT.md` | Added `npm run db:create` helper; created `sme_store` DB, applied all 11 migrations, seeded initial shop/products/customers, and verified HTTP integration tests. |
| 2026-11-29 14:54 (IST) | Fixed Mic Speech Recognition & Product Creation Flows | `backend/src/modules/voice/{providers/llm/localFallback.js,resolver.js,executor.js}`, `backend/tests/unit/voice.test.js`, `frontend/web/src/voice/VoiceBar.tsx`, `frontend/web/src/features/inventory/InventoryPage.tsx`, `CONTEXT.md` | Added browser Web Speech API mic transcription, `add_product` voice execution + live cache refresh, and manual "+ Add Product" form on InventoryPage; verified 32/32 backend tests, lint, & TS. |
| 2026-11-30 18:56 (IST) | Added Figma Design Export & Tokens | `frontend/web/figma-export/vyapar-voice-screens.html`, `frontend/web/figma-export/design-tokens.json`, `CONTEXT.md` | Created standalone HTML artboard sheet (for html.to.design Figma import) and W3C/Tokens Studio design-tokens.json. |
| 2026-11-30 19:08 (IST) | Integrated Gemini AI NLU Provider | `backend/src/config/env.js`, `backend/.env.example`, `backend/src/modules/voice/providers/llm/index.js`, `backend/src/modules/voice/interpreter.js`, `CONTEXT.md` | Added Google Gemini (`gemini-2.5-flash`) JSON-structured NLU extraction with clean entity parsing (product, unit, price, qty) and human-readable confirmation summaries. |
| 2026-11-30 19:12 (IST) | Configured Render & Vercel Deployment | `render.yaml`, `backend/knexfile.js`, `backend/src/app.js`, `frontend/web/vercel.json`, `frontend/web/src/api/client.ts`, `CONTEXT.md` | Added Render blueprint (`sme-store-db` + `sme-voice-backend`), production Postgres SSL + `trust proxy`, Vercel SPA `vercel.json`, and API URL normalization. |
| 2026-11-30 20:12 (IST) | Connected Vercel & Render Production URLs | `render.yaml`, `backend/src/app.js`, `frontend/web/vercel.json`, `CONTEXT.md` | Wired `https://kirinastore.vercel.app` into Render `CORS_ORIGINS`, normalized CORS trailing slashes, and added `/api/:path*` proxy rewrite in `vercel.json`. |
| 2026-11-30 20:20 (IST) | Added Root `vercel.json` to Fix 404 on Vercel | `vercel.json`, `CONTEXT.md` | Added root-level `vercel.json` pointing `buildCommand` and `outputDirectory` to `frontend/web` so Vercel builds and serves the app even when Root Directory is left at `/`. |
| 2026-11-30 20:37 (IST) | Fixed Vercel-to-Render API Routing & Render Internal Postgres SSL | `backend/knexfile.js`, `frontend/web/src/api/client.ts`, `CONTEXT.md` | Disabled SSL for Render internal Postgres connections (`dpg-*-a`), set production `client.ts` API base URL to `https://sme-voice-backend.onrender.com/api/v1`, and added safe JSON response parsing. |
| 2026-11-30 22:37 (IST) | Updated Gemini Model Default & Resilient Model Fallback | `backend/src/config/env.js`, `backend/src/modules/voice/providers/llm/index.js`, `backend/src/app.js`, `backend/.env.example`, `render.yaml`, `backend/tests/unit/voice.test.js`, `CONTEXT.md` | Replaced retired `gemini-2.5-flash` with `gemini-3-flash-preview` + fallback chain (`gemini-3.5-flash-lite`, `gemini-3.1-flash-lite`, `gemini-3.8-flash`) on 404/503, added env trimming and `/api/v1/health` `llmConfigured` diagnostic; verified 35/35 backend unit tests & ESLint clean. |

