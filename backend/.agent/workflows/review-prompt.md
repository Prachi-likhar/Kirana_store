---
description: Run this FIRST every time the user gives a new prompt
---
# Review-the-prompt workflow

1. Read `docs/PROGRESS.md` and the last entries of `docs/research/prompt-log.md`. Write in 3 lines: what is already done, what is in progress, what is next.
2. Read the new user prompt twice. Extract: (a) the exact request, (b) constraints, (c) which spec files and contract endpoints it touches.
3. Compare with `spec/` and `docs/API_CONTRACT.md`. List conflicts or gaps.
4. Skill check: does the task need a capability you do not have a skill for (see `.agent/skills/`)? If yes, create the skill NOW using `.agent/skills/skill-forge/SKILL.md`, then use it in this same task.
5. Information check: if you are not sure about a library API, version, Hindi/regional language behaviour, a provider limit or pricing, follow `.agent/skills/web-research/SKILL.md`. Do not rely on memory for versions or APIs.
6. Write the plan (numbered, small steps) into a new entry in `docs/research/prompt-log.md` BEFORE writing code.
7. Execute the plan step by step; tick `docs/PROGRESS.md` as you go.
8. Run `workflows/final-error-check.md`. Fix every error, run it again until clean.
9. Update `docs/PROGRESS.md` and finish the prompt-log entry (result + errors fixed). Reply to the user with: done / not done / assumptions / next step.
