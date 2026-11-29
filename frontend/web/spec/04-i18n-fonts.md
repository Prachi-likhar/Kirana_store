# 04 i18n and fonts
- Files `src/i18n/locales/{hi,hinglish,en,mr,gu,bn,ta,te}.json`, identical key sets; a unit test fails if any key is missing. Default `hi`. Stored in localStorage and synced to `PATCH /me/language`.
- Namespaces by feature (common, voice, errors, inventory, khata, ...). Error codes map to `errors.<code>`; the backend `i18nKey` is the source.
- Hinglish = Hindi in Roman script. Do NOT machine-translate silently: write translations carefully; mark any you are unsure about in `docs/research/open-questions.md` for a native-speaker review.
- Numbers: Indian digit grouping (12,34,567) and Rupee symbol; Devanagari numerals NOT used by default (setting optional). Dates dd-MMM-yyyy in shop timezone.
- Fonts: self-host Noto Sans + Noto Sans Devanagari first; load Bengali/Gujarati/Tamil/Telugu fonts lazily on language switch (check web-research for sizes).
