# 05 Voice pipeline (the core feature)
Flow: transcribe -> interpret -> resolve/validate -> confirm -> execute -> (undo). STT only transcribes; the LLM only interprets; the backend validates and executes. The LLM NEVER touches the DB and NEVER decides permissions.

## /voice/transcribe
multer memory storage, max 10 MB / 30 s, accept webm/opus, ogg, wav, m4a/aac, mp4. Normalise to the provider's format (ffmpeg in the Docker image, documented). Language hint default `hi`. Return `empty:true` when transcript is blank or only noise tokens ("[music]", ".", "you"). Timeouts + one retry; on failure return STT_FAILED (clients fall back to typing). Never store the audio (privacy) - discard after transcription; store only the transcript on the voice_command.

## /voice/interpret
1. Normalise transcript (keep original in DB). Compute `contentHash` over normalised operations after interpretation.
2. Build LLM input: transcript, locale, today's date and shop timezone, role, and a compact catalogue hint (top-N product names/aliases and customer/supplier names for this shop only - tenant-scoped, size-capped) so the model maps nicknames ("maggi") to real names.
3. Call LLM with a system prompt that FORCES JSON-only output matching the zod schema in `src/modules/voice/schema.js`:
   `{operations:[{intent, entities:{product,qty,unit,person,amount,date}, confidence:0..1, ambiguities:[string]}]}`
   Intents: stock_in, sale, stock_query, add_product, khata_credit, khata_payment, supplier_payment, balance_query, expense_add, attendance_mark, salary_query, report_query, reorder_suggestion.
   Prompt must include: preserve product names/numbers/units/dates exactly; convert number words (ek, do, teen, paanch, dedh=1.5, dhai=2.5, sawa, paune ...) to digits but keep the raw phrase in `ambiguities` if unsure; "kuch/thoda/bahut" quantities are NOT numbers -> leave qty null and add an ambiguity; support multiple operations per sentence; relative dates ("kal","parso","aaj") returned as words and resolved by backend, not by the LLM.
4. Parse: strip code fences, `JSON.parse`, zod validate. If invalid, retry once with the error message; if still invalid -> status `failed`, spoken text asks to repeat.
5. Resolve (`resolver.js`): map each entity to DB rows with fuzzy+alias match (spec 04). Outcomes per entity: exact (>=0.9 and unique) / ambiguous (several close) / unknown (none). Similar customer names (two Rameshes) -> clarification `kind:person` with options `{value:id,label:name,hint:"मोबाइल ...1234"}` (last-4 digits). Misheard product ("chini" vs "chana") -> `kind:product` options.
6. Validate: role permission per intent (spec 03); stock never negative for `sale`; qty present and > 0; amount present for money intents; date resolved in shop timezone (`kal` -> yesterday when past tense "aaya/bika", ambiguous -> put the resolved date on the card). Any `confidence < 0.8` -> `needs_clarification` (editable transcript flow), never auto-run.
7. Duplicate check: same idempotencyKey -> return the stored response; same user+contentHash within 2 minutes -> 409 DUPLICATE_COMMAND (canForce).
8. Output per contract: read-only intents are executed immediately via read services (recorded data only, no LLM-invented numbers) -> `answered` with `spokenText` + `table`/`chart` payload. Write intents -> `awaiting_confirmation` with `card` and `spokenText` in the user's language (e.g. "चावल 20 किलो आया, चावल 5 किलो बिका। ठीक है?"). Build spoken text from i18n templates in `src/modules/voice/templates/<lang>.json` with the 8 languages, NOT from free LLM text.
## /voice/:id/confirm
Re-validate everything (state may have changed), then ONE transaction: execute each operation via the same module services used by REST, write `audit_log` rows with `voice_command_id`, set status `executed`, `undo_until = now()+60s`. Response `spokenText` e.g. "हो गया। चावल का स्टॉक अब 45 किलो है।" Idempotent: second confirm returns the same result.
## /voice/:id/undo
Allowed only before `undo_until` and by the same user. Creates reversing entries for every row written by that command (found via audit_log), status `undone`. Never delete.
## Failure behaviours (must all be implemented and tested)
Use the table in `docs/SOURCE_PROMPT.md` section 3 and `spec/10-errors-matrix.md`.
