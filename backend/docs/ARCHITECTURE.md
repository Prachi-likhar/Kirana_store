# Backend Architecture

## Overview
Multi-vertical SME voice-first business assistant & management API built with Node.js 20 LTS, Express, PostgreSQL 16, and Knex.
Supports all business types (`kirana`, `retail`, `wholesale`, `pharmacy`, `apparel`, `electronics`, `hardware`, `services`, `general`) via configurable `business_type` and `settings` profiles on `shops`.

## Folder Tree
```text
backend/
  package.json  .env.example  Dockerfile  docker-compose.yml  knexfile.js  eslint.config.js  README.md
  migrations/        # Timestamped Knex migrations (001 through 011)
  seeds/             # Deterministic seed data
  src/
    server.js        # HTTP listener + graceful shutdown
    app.js           # Express app & middleware pipeline
    config/          # env.js (zod-validated), constants.js, businessProfiles.js
    db/              # knex.js, tx.js (withTransaction + scoped tenant helper)
    middleware/      # auth.js, requireRole.js, tenant.js, validate.js, errorHandler.js, rateLimit.js, requestId.js
    lib/             # money.js (paise), qty.js, dates.js, errors.js, audit.js, idempotency.js, text.js
    modules/
      auth/ users/ shops/ products/ stock/ sales/ purchases/ customers/ suppliers/ khata/ expenses/
      employees/ attendance/ leave/ payroll/ finance/ insights/ alerts/ notifications/ settings/
      voice/         # routes, controller, service, interpreter.js, resolver.js, executor.js, undo.js, providers/{speech,tts,llm}
    jobs/            # alertsJob.js, cleanup.js
  tests/
    unit/
    integration/
    voice-utterances/
  docs/
```

## Request Pipeline
```text
requestId -> helmet/cors -> json (1mb) -> rateLimit -> auth (JWT) -> tenant (req.ctx) -> requireRole -> validate (zod) -> controller/service -> errorHandler
```

## Layering Rule
- **Routes (`routes.js`)**: HTTP route definitions, `requireRole`, and `validate(zodSchema)`.
- **Controllers (`controller.js`)**: Extract `req.ctx` and validated input, invoke `service`, return standard API envelope.
- **Services (`service.js`)**: Business rules, money/qty math, DB transactions, audit logging.
- **Repositories (`repo.js`)**: Pure SQL via Knex using `scoped(trx, table, ctx)` to enforce `shop_id = ctx.shopId`.

## STT Provider Comparison (P0 Research - 2026-11-29)

| Provider | Hindi / Hinglish Accuracy | Regional Languages (mr/gu/bn/ta/te) | p50 / p95 Latency (5s audio) | Cost / Hour | Hosting | Data Privacy |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Sarvam AI (Saaras v3/v4)** | **Best** (native code-mixing & noisy shop/telephony audio) | Native support for all 10+ Indic languages | ~250ms–450ms (p50), < 1.2s (p95) | ~₹29.40/hr (₹0.49/min) | Cloud (India) | Processed strictly in India; RBI/local compliant |
| **Whisper (Self-hosted faster-whisper)** | Good on clean Hindi; weaker on rapid Hinglish code-switching | Supported (variable accuracy on mr/gu) | ~400ms–900ms (GPU), >2s (CPU) | Infra cost only (GPU server) | Self-hosted | Full data sovereignty; audio never leaves infra |
| **OpenAI Whisper API** | Good on clean Hindi; tends to transliterate or drop Hinglish | Supported | ~800ms–1.8s | ~$0.36/hr ($0.006/min) | Cloud (US/Global) | Sent to OpenAI API |
| **Google Cloud STT (Chirp)** | High on formal grammar; weaker on colloquial Hinglish | Strong coverage (mr, gu, bn, ta, te) | ~600ms–1.5s | ~$0.96–$1.44/hr | Cloud (GCP) | Regional GCP endpoints available |
| **Azure Speech** | Good formal Hindi; moderate Hinglish | Good regional coverage | ~700ms–1.6s | ~$1.00/hr | Cloud (Azure) | Regional Azure endpoints available |

**Selected Architecture**:
- Default local/self-hosted provider: `STT_PROVIDER=whisper` (`faster-whisper` HTTP wrapper in Docker Compose).
- Primary Indian cloud adapter: `CLOUD_STT_PROVIDER=sarvam` (Sarvam AI Saaras) for superior Hinglish code-switching and noisy retail environments.
- Timeout: 8s for STT, 10s for LLM (`@anthropic-ai/sdk`), with 1 retry on transient failures.
