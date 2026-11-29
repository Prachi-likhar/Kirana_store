# 05 API client and auth
- `api/client.ts`: base URL from `VITE_API_URL`, unwrap `{ok,data}`, throw typed `ApiError{code,i18nKey,status,details}`. Attach Bearer token; on 401 TOKEN_EXPIRED do ONE refresh (single-flight) then retry; on failure logout.
- Tokens: access in memory, refresh in `localStorage` (document the trade-off in decisions.md) or httpOnly cookie if backend supports it (ask via open-questions).
- Types in `api/types.ts` are a hand-written mirror of `docs/API_CONTRACT.md`. Never invent fields. If the contract is unclear, write to `docs/research/open-questions.md` and use the most conservative reading.
- Use TanStack Query for reads; mutations invalidate relevant keys; idempotency key (`crypto.randomUUID()`) generated once per voice command.
