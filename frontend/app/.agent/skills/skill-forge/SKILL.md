---
name: skill-forge
description: Create a new Antigravity skill on the spot when the current task needs knowledge or a repeatable procedure that no existing skill covers.
---
# skill-forge

When to use: during step 4 of `workflows/review-prompt.md`, or any time you notice you are about to repeat the same multi-step procedure or need domain knowledge you lack.

Steps:
1. Name the gap in one sentence ("I need to know how to X reliably").
2. If the gap is factual, first use `.agent/skills/web-research/SKILL.md` and save findings to `docs/research/`.
3. Create `.agent/skills/<kebab-name>/SKILL.md` with this exact frontmatter:
   ```
   ---
   name: <kebab-name>
   description: <one sentence: what it does AND when to use it>
   ---
   ```
   Body: purpose, step-by-step procedure, inputs/outputs, checks, and 1 worked example. Keep under 150 lines.
4. Put long reference material in `.agent/skills/<kebab-name>/resources/` and link it from SKILL.md.
5. Log "Created skill <name> because <reason>" in `docs/research/decisions.md`.
6. Use the skill immediately in the current task; if it fails, fix the skill file (skills are living docs).
