# 13 Docker and env
`docker-compose.yml` (in backend/): `postgres:16` (healthcheck, volume), `api` (Dockerfile, depends_on healthy db, runs migrate then start), optional `whisper` profile (faster-whisper HTTP wrapper) enabled via `--profile whisper`.
`.env.example` keys: NODE_ENV, PORT, DATABASE_URL, JWT_ACCESS_SECRET, JWT_REFRESH_SECRET, CORS_ORIGINS, ANTHROPIC_API_KEY, ANTHROPIC_MODEL, STT_PROVIDER, WHISPER_URL, OPENAI_API_KEY (optional), CLOUD_STT_PROVIDER, CLOUD_STT_KEY, TTS_PROVIDER, DEFAULT_TIMEZONE, LOG_LEVEL. Validate all with zod at boot and fail fast with a readable message.
Run checklist to put in README: `cp .env.example .env` -> `docker compose up -d --build` -> `docker compose exec api npm run migrate` -> `npm run seed` -> `npm test` -> `curl localhost:PORT/api/v1/health`.
