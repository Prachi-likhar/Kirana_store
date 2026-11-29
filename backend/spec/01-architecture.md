# 01 Architecture
## Folder tree (create exactly this)
```
backend/
  package.json  .env.example  Dockerfile  docker-compose.yml  knexfile.js  eslint.config.js  README.md
  migrations/        (timestamped, one per concern, see spec/02)
  seeds/             (01_shop.js ... see spec/12)
  src/
    server.js        (listen + graceful shutdown)   app.js (express app, middleware order)
    config/          env.js (zod-validated env), constants.js
    db/              knex.js, tx.js (withTransaction helper)
    middleware/      auth.js, requireRole.js, tenant.js, validate.js, errorHandler.js, rateLimit.js, requestId.js
    lib/             money.js (paise), qty.js (decimal string math), dates.js (shop timezone), errors.js (AppError + codes), audit.js, idempotency.js, text.js (normalise, devanagari/roman, number words)
    modules/
      auth/ users/ shops/ products/ stock/ sales/ purchases/ customers/ suppliers/ khata/ expenses/
      employees/ attendance/ leave/ payroll/ finance/ insights/ alerts/ notifications/ settings/
      voice/           (routes, controller, service, interpreter.js, resolver.js, executor.js, undo.js, providers/{speech,tts,llm})
    jobs/            alertsJob.js (cron), cleanup.js
  tests/             unit/ integration/ voice-utterances/ (100+ cases as JSON)
  docs/              (see docs/ in this zip)
```
Layering per module: `routes.js` (HTTP + zod) -> `service.js` (business rules, transactions) -> `repo.js` (SQL only). Controllers never touch SQL; repos never check roles.
## Request pipeline
requestId -> helmet/cors -> json (limit 1mb) -> rateLimit -> auth (JWT) -> tenant (sets req.ctx = {shopId,userId,role,employeeId,tz}) -> requireRole -> validate(zod) -> handler -> errorHandler (envelope from API_CONTRACT).
## STT provider comparison (fill the table in docs/ARCHITECTURE.md after web-research)
Candidates: Whisper (self-hosted faster-whisper), OpenAI Whisper API, Google Cloud Speech-to-Text, Sarvam AI, Azure Speech. Columns: Hindi/Hinglish accuracy, regional language coverage (mr/gu/bn/ta/te), p50/p95 latency (target < 2 s for ~5 s audio), cost per hour, hosting, data-privacy note. Cite sources and dates.
## Providers
```
SpeechProvider { transcribeFile(buffer, {mime, languageHint}) -> {text, language, confidence|null, durationMs}
                 transcribeStream(stream, opts) -> async iterator of partials (may throw NOT_SUPPORTED)
                 supportedLanguages() -> string[] }
TtsProvider    { synthesize(text, language) -> {audio: Buffer, mime} | throws TTS_NOT_CONFIGURED }
LlmProvider    { interpret({transcript, locale, today, tz, catalogHints}) -> parsed JSON }
```
Selected by env: `STT_PROVIDER=whisper|cloud`, `TTS_PROVIDER=none|cloud`, `LLM_PROVIDER=anthropic`. Wrap each with timeout (STT 8 s, LLM 10 s) and 1 retry.
