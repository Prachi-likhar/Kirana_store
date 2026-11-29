---
name: web-research
description: Look up current information on the web (library versions, APIs, provider limits, language/NLU facts) and record it so it is not looked up twice.
---
# web-research

Use when you are unsure, or when anything may have changed since your training (versions, SDK signatures, pricing, model names, platform rules).

Procedure:
1. First read `docs/research/` - the answer may already be recorded.
2. Search with short specific queries. Prefer official docs, npm pages, GitHub repos, vendor docs. Avoid forums unless nothing else exists.
3. Open the page, do not rely on the snippet. Cross-check anything important with a second source.
4. Record in `docs/research/decisions.md`: question, answer, source URL, date, and the decision taken.
5. Versions: record the exact version you pin and the date checked.
6. If the web does not give a clear answer, write it in `docs/research/open-questions.md` and choose the safest option; never invent facts.
