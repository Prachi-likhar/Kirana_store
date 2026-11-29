# Core rules (frontend/app)

1. Scope: you work ONLY inside `frontend/app/`. The final project has exactly TWO top-level folders: `backend/` and `frontend/` (frontend contains `web/` and `app/`). Never create other top-level folders or files at the repo root.
2. Source of truth order: `docs/API_CONTRACT.md` > `spec/*.md` > `docs/SOURCE_PROMPT.md` > your own ideas. If they conflict, follow the higher one and log the conflict in `docs/research/open-questions.md`.
3. No placeholders, no `TODO`, no lorem ipsum, no dummy data outside the seed script. Every file is written in full.
4. Pin every dependency to an exact version (no `^`, no `~`, no `latest`). Look the real latest stable version up on npm (web search) before pinning; never invent a version number.
5. Never guess quantities, amounts, people or products. Ask or mark as ambiguous. Money is integer paise, quantity is a decimal string.
6. Never delete financial records. Corrections are reversing entries.
7. Every query and every endpoint is scoped by `shop_id` taken from the JWT, never from the request body or URL.
8. Never print or commit secrets. Only `.env.example` is committed.
9. Write small, typed/validated units. After writing each file, "compile" it mentally: imports resolve, names match, routes match the contract.
10. Before you say "done" you MUST run the checks in `workflows/final-error-check.md`.
