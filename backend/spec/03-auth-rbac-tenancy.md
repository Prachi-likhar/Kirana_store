# 03 Auth, RBAC, tenancy
- Login = phone + numeric PIN (4-6 digits; low-literacy friendly). bcryptjs cost 10. Lock for 15 min after 5 failed attempts (per phone+IP).
- Access JWT 15 min, refresh 30 days stored hashed in `refresh_tokens`, rotated on use, reuse of a revoked token revokes the whole family.
- Claims: `sub, shopId, role, employeeId?`. NEVER read shopId/employeeId from body, query or URL.
- `tenant` middleware builds `req.ctx`. Repos receive `ctx` and ALWAYS add `where shop_id = ctx.shopId`. Provide a helper `scoped(trx, table, ctx)` that applies the filter so it cannot be forgotten. Writing a query without it must fail code review.
- Permission matrix lives in ONE file `src/modules/auth/permissions.js`: `{ route/intent -> allowed roles }`. Both HTTP middleware (`requireRole`) and the voice executor import it.
- Employee allowed intents: `attendance_mark` (own only, if owner enabled in settings), `salary_query` (own). Everything else -> refusal with i18n key `errors.employee_restricted`, no entity names, no numbers in the message.
- Cross-tenant access returns 404 (not 403) to avoid leaking existence.
- Tests required: tenant isolation (shop A user cannot read/write shop B for EVERY module), employee cannot reach any owner route, employee cannot read another employee via voice or REST.
