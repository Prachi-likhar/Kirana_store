---
description: Run at the END of every prompt before reporting completion
---
# Final error check (loop until clean)

Backend commands (run all, read output):
1. `npm run lint`
2. `npm test` (zero failures, zero skipped)
3. `docker compose up -d --build` then `docker compose exec api npm run migrate` on an EMPTY database, then `npm run seed`
4. `curl -s localhost:${PORT}/api/v1/health` returns ok
5. Contract check: every path in `docs/API_CONTRACT.md` has a route; every error code is produced somewhere
6. Tenant-isolation and role tests exist for every module

Generic checks for every package:
- Every import path resolves; every exported name that is imported exists; no circular imports.
- Every route/endpoint/field name matches `docs/API_CONTRACT.md` exactly (camelCase, paise, quantity strings).
- No `TODO`, `FIXME`, `console.log` debugging, hard-coded secrets, or unpinned versions: `grep -rnE "TODO|FIXME|lorem" .` must be empty.
- Run the real commands listed above in the terminal and READ the output. Do not assume they pass.
- If any command fails: fix the cause (not the symptom), re-run ALL checks from the top.
- Record the final result (commands run + pass/fail + fixes) in `docs/research/prompt-log.md`.
