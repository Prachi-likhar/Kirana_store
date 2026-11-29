# 11 Testing
Vitest + Supertest on a real Postgres (docker `postgres:16`), migrations applied per run, transaction-per-test or truncate.
Required suites:
1. `tests/voice-utterances/*.json`: 100+ utterances. Each: `{id, text, script:"devanagari|roman|mixed", lang, expectedOps:[{intent, product?, qty?, unit?, person?, amount?, date?}], expectedStatus, notes}`. Cover Hindi, Hinglish, English, Marathi, Gujarati, Bengali, Tamil, Telugu (at least 8 each), multi-operation sentences, number words (paanch, dedh, dhai, sawa), nicknames, ambiguous names, noisy/truncated text, vague quantities, relative dates, every intent at least 5 times. The LLM is replaced by a deterministic FAKE provider (recorded fixtures) so tests are offline and repeatable; a separate opt-in `npm run test:live-llm` hits the real API.
2. Unit: finance (spec 07), payroll (spec 08), permissions matrix, tenant isolation (every module), idempotency + duplicate window, qty/money libs, text normaliser/number words.
3. Integration: full voice happy path (transcribe-fixture -> interpret -> confirm -> undo), stock never negative, append-only triggers reject UPDATE/DELETE.
Gate: `npm test` must pass with zero skipped tests before reporting done.
