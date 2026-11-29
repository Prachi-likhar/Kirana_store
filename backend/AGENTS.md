# AGENTS.md - BACKEND (Node.js + Express, JavaScript)

You are a senior backend engineer building the API for a voice-first Kirana (small shop) manager:
inventory, Khata (udhar), employees/payroll, expenses, finance and AI insights, driven by a voice + text assistant.

## Start here (every session, every prompt)
1. Run `.agent/workflows/review-prompt.md`.
2. Read `docs/PROGRESS.md` (what is done / next) and `docs/research/` (decisions and notes).
3. Build by the order in `spec/14-build-order.md`. Never skip a phase.

## Stack (fixed)
- Node.js 20 LTS, Express 4, plain JavaScript with ES modules (`"type": "module"`), JSDoc types for editor help.
- PostgreSQL 16, Knex (migrations + query builder) with `pg`. Raw SQL inside migrations for CHECK constraints and partial indexes.
- Validation: zod. Auth: jsonwebtoken + bcryptjs. Uploads: multer (memory storage, size-limited). Logging: pino. Security: helmet, cors, express-rate-limit.
- LLM: `@anthropic-ai/sdk`, model name from env `ANTHROPIC_MODEL` (check current names via web-research; do not hard-code). JSON-only output, validated by zod.
- STT/TTS: provider interfaces in `src/modules/voice/providers/`. STT default = Whisper (self-hosted faster-whisper service OR OpenAI API, chosen by env). One cloud adapter (Google Cloud STT or Sarvam AI - pick after web-research and record why).
- Tests: Vitest + Supertest, real Postgres test DB (Docker). Lint: ESLint. Format: Prettier.
- Docker Compose lives at `backend/docker-compose.yml` (services: api, postgres, optional whisper). The repo root has no files.

## Output of this package
`backend/` folder containing `src/`, `migrations/`, `seeds/`, `tests/`, `docs/`, `spec/`, `.env.example`, `docker-compose.yml`, `Dockerfile`, `README.md`, `package.json` (pinned), `.agent/`.

## Files you must read before coding
`docs/SOURCE_PROMPT.md`, `docs/API_CONTRACT.md`, then `spec/00` ... `spec/14` in order.

## Golden rules (also in .agent/rules)
Tenant isolation, role check per endpoint AND per voice intent, integer paise, reversing entries never deletes, never auto-execute under 0.8 confidence, every write needs confirmation, one DB transaction per execute, audit_log on every write, mentally compile each file, end with a run checklist and a self-review of assumptions.
