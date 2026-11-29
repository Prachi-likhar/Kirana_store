# Memory log rules (what you did and what you will do)

You have no memory between sessions. The files in `docs/` ARE your memory.

- `docs/PROGRESS.md`   : what is DONE, what is IN PROGRESS, what is NEXT (checkbox list per build phase). Update it after every meaningful step.
- `docs/research/prompt-log.md` : one entry per user prompt (date, prompt summary, your understanding, plan, result, errors found and fixed).
- `docs/research/decisions.md`   : every technical decision with the reason and the source link if it came from the web.
- `docs/research/open-questions.md` : anything unclear, and contract-change requests to other packages.
- `docs/ASSUMPTIONS.md` : assumptions you made (the self-review in the original prompt asks for this list).

FIRST action of every session and every new prompt: read `docs/PROGRESS.md`, then the last 3 entries of `docs/research/prompt-log.md`.
LAST action: update both files. If a file is missing, create it from the template in `docs/`.
