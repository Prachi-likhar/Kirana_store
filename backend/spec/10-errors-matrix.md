# 10 Errors matrix (each row = a test)
| Situation | Backend behaviour | Contract |
|---|---|---|
| Empty/noisy transcript | `/voice/transcribe` -> data.empty=true | 200 |
| Confidence < 0.8 | status needs_clarification, no execute | 200 |
| Mixed languages | entities preserved exactly, reply in user's language | 200 |
| chini/chana | clarification kind=product with options | 200 |
| "kuch packet" | clarification kind=quantity, qty null | 200 |
| Two Rameshes | clarification kind=person, hint = phone last 4 | 200 |
| Unknown product/person | clarification kind=create_entity (confirm to create) | 200 |
| Sale > stock | block with available qty, ask to adjust | 409 INSUFFICIENT_STOCK |
| Duplicate command | idempotency replay / 2-min same-content warning | 200 replay / 409 DUPLICATE_COMMAND |
| Relative date | resolved in shop tz, date shown on card | 200 |
| STT/LLM down | plain error, client keeps input | 502 STT_FAILED / LLM_FAILED |
| Employee restricted | polite refusal, zero data | 403 FORBIDDEN_ROLE |
| Undo after 60 s | rejected | 409 UNDO_EXPIRED |
| Negative stock via REST | rejected | 409 INSUFFICIENT_STOCK |
