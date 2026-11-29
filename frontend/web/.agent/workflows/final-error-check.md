---
description: Run at the END of every prompt before reporting completion
---
# Final error check (loop until clean)

Web commands (run all, read output):
1. `npm run lint`
2. `npm run typecheck` (tsc --noEmit, strict)
3. `npm test` (Vitest, incl. i18n key parity across 8 locales)
4. `npm run build` (check bundle size budget in spec/06)
5. Every call in `src/api/` matches a path in `docs/API_CONTRACT.md`; mic button present on every authenticated layout

Generic checks for every package:
- Every import path resolves; every exported name that is imported exists; no circular imports.
- Every route/endpoint/field name matches `docs/API_CONTRACT.md` exactly (camelCase, paise, quantity strings).
- No `TODO`, `FIXME`, `console.log` debugging, hard-coded secrets, or unpinned versions: `grep -rnE "TODO|FIXME|lorem" .` must be empty.
- Run the real commands listed above in the terminal and READ the output. Do not assume they pass.
- If any command fails: fix the cause (not the symptom), re-run ALL checks from the top.
- Record the final result (commands run + pass/fail + fixes) in `docs/research/prompt-log.md`.
