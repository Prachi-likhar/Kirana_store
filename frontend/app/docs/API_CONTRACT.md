# API CONTRACT (single source of truth shared by backend, web and app)

Base URL: `/api/v1`. JSON UTF-8. Auth header: `Authorization: Bearer <accessToken>`.
The backend OWNS this file. If a frontend needs a change, it records the request in
`docs/research/open-questions.md`; the backend change is made first, then this file is updated in ALL THREE packages.

## Envelope
Success: `{ "ok": true, "data": <any>, "meta": { "page"?, "limit"?, "total"? } }`
Error:   `{ "ok": false, "error": { "code": "STRING_CODE", "message": "English dev message", "i18nKey": "errors.xxx", "details": {} } }`

Common error codes: VALIDATION_FAILED(400), UNAUTHENTICATED(401), TOKEN_EXPIRED(401), FORBIDDEN_ROLE(403), NOT_FOUND(404),
DUPLICATE_COMMAND(409), INSUFFICIENT_STOCK(409), AMBIGUOUS_ENTITY(409), LOW_CONFIDENCE(422), INSUFFICIENT_DATA(422),
STT_FAILED(502), LLM_FAILED(502), RATE_LIMITED(429), INTERNAL(500).
Rule: an employee hitting an owner-only route gets FORBIDDEN_ROLE with NO data in `details`.

## Money and numbers
- Money = integer PAISE (BIGINT) everywhere on the wire, field suffix `Paise`. Clients format to rupees for display.
- Quantity = decimal STRING with up to 3 places (e.g. "20.000") plus `unit` (kg, g, l, ml, pcs, packet, dozen, box). Never floats.
- Dates = ISO `YYYY-MM-DD`; timestamps = ISO 8601 UTC. Shop timezone default `Asia/Kolkata`.
- All JSON keys camelCase on the wire (DB is snake_case; map in the repository layer).

## Auth
| Method | Path | Body -> Response |
|---|---|---|
| POST | /auth/register-shop | {shopName, ownerName, phone, pin, language?} -> {user, shop, accessToken, refreshToken} |
| POST | /auth/login | {phone, pin} -> {user, accessToken, refreshToken} |
| POST | /auth/refresh | {refreshToken} -> {accessToken, refreshToken} (rotation; old token revoked) |
| POST | /auth/logout | {refreshToken} -> {} |
| GET | /me | -> {user:{id,name,role,shopId,language}, shop?} |
| PATCH | /me/language | {language: hi|hinglish|en|mr|gu|bn|ta|te} -> {language} |

Access token 15 min, refresh 30 days. JWT claims: `sub, shopId, role (owner|employee), employeeId?`.

## Owner endpoints (role=owner only)
- Products: GET/POST `/products`, GET/PATCH/DELETE(soft) `/products/:id`, GET `/products/search?q=` (fuzzy+alias), POST `/products/:id/aliases`
- Stock: POST `/stock/in`, POST `/stock/adjust`, GET `/stock/transactions`, GET `/stock/low`
- Sales: POST `/sales` (cash|upi|credit, lines[]), GET `/sales`, GET `/sales/:id`, POST `/sales/:id/reverse`
- Purchases: POST `/purchases`, GET `/purchases`, GET `/purchases/:id`
- Customers (Khata): GET/POST `/customers`, GET/PATCH `/customers/:id`, GET `/customers/:id/ledger`, POST `/khata/credit`, POST `/khata/payment`, GET `/khata/overdue`
- Suppliers: GET/POST `/suppliers`, GET `/suppliers/:id/ledger`, POST `/suppliers/:id/payments`
- Expenses: GET/POST `/expenses`
- Employees: GET/POST `/employees`, GET/PATCH `/employees/:id`, POST `/employees/:id/salary-structure`, POST `/attendance`, GET `/attendance?employeeId&month`, GET/PATCH `/leave-requests`, POST `/salary-advances`, POST `/payroll/calculate` (returns full breakdown, writes nothing), POST `/payroll/pay`
- Finance: GET `/finance/summary?from&to`, `/finance/pnl`, `/finance/receivables`, `/finance/payables`, `/finance/cashflow`  (each value tagged `kind: "actual"|"estimate"`)
- Insights: GET `/insights/reorder`, `/insights/movers`, `/insights/forecast` (422 INSUFFICIENT_DATA if < 30 days of data)
- Settings: GET/PATCH `/settings` (alert thresholds, payroll policy, timezone, default language, voice provider hints)
- Notifications: GET `/notifications`, PATCH `/notifications/:id/read`, GET/PUT `/notifications/preferences`

## Employee self-service endpoints (role=employee, own data ONLY, id comes from the JWT, never from the URL)
GET `/me/attendance?month=`, GET/POST `/me/leave-requests`, GET `/me/leave-balance`, GET `/me/salary`, GET `/me/advances`, GET `/me/deductions`.
Employees may use the Assistant only for: attendance/leave/salary/advances/deductions of themselves. Everything else -> polite refusal.

## Voice (both roles; permissions enforced per intent)
1. POST `/voice/transcribe` (multipart: `audio` file, `languageHint?`) -> `{transcript, language, confidence|null, provider, durationMs}`
   - Empty/silent audio -> `{transcript:"", ...}` + HTTP 200 with `data.empty=true`; client shows the "आवाज़ साफ़ नहीं आई" message.
2. POST `/voice/interpret` `{transcript, idempotencyKey (uuid), locale}` ->
   ```
   { voiceCommandId, status, operations:[{ id, intent, entities:{product?,qty?,unit?,person?,amount?,date?}, confidence, ambiguities:[] }],
     clarifications:[{ id, kind:"product"|"person"|"quantity"|"create_entity", question, options:[{value,label,hint?}] }],
     card:{ title, lines:[{text, date?}], warnings:[] }, spokenText, requiresConfirmation, result?, table?, chart? }
   ```
   status enum: `needs_clarification | awaiting_confirmation | answered | rejected | failed`
   - Read-only intents (stock_query, balance_query, salary_query, report_query, reorder_suggestion) -> status `answered` with `result/table/chart` and `spokenText`.
   - Any write intent -> `awaiting_confirmation` (or `needs_clarification` first). NEVER executes here.
   - confidence < 0.8 on any operation -> `needs_clarification` / editable transcript, never auto-execute.
3. POST `/voice/:id/clarify` `{answers:[{clarificationId, value}]}` -> same shape as interpret.
4. POST `/voice/:id/confirm` `{idempotencyKey}` -> `{status:"executed", spokenText, results:[...], undoUntil}` (single DB transaction: record + ledger + audit_log).
5. POST `/voice/:id/cancel` -> `{status:"cancelled"}`
6. POST `/voice/:id/undo` (within 60 s of execute) -> `{status:"undone"}` via reversing entries, never deletion.
7. GET `/voice/history?limit=` -> recent commands for the current user.
8. POST `/voice/tts` `{text, language}` -> audio stream, or 501 `TTS_NOT_CONFIGURED`; clients then use on-device TTS.
Duplicate content within 2 minutes (same user + same normalised operations) -> 409 DUPLICATE_COMMAND with `details.canForce=true`; client warns, and may resend with `force:true`.

voice_commands.status values: received, interpreted, needs_clarification, awaiting_confirmation, executed, cancelled, rejected, failed, undone.

## Text assistant
The typing fallback uses exactly the same `/voice/interpret` with the typed text. No separate endpoint.

## Health
GET `/health` -> `{status:"ok", db:"ok", version}` (no auth).

## Supported language codes
`hi` (default), `hinglish`, `en`, `mr`, `gu`, `bn`, `ta`, `te`. Same codes are the i18n file names in web and app.
