---
name: skill-builder-and-web-research
description: Autonomously create, forge, and refine skills on the fly whenever encountering unfamiliar procedures, tools, libraries, or tasks, and directly research up-to-date documentation, APIs, models, and specifications from the web. Use whenever facing a capability gap, needing official web docs or current versions, or when a multi-step task would benefit from an automated, reusable skill.
---

# Skill Builder & Direct Web Research

## Purpose
Enables the agent to be completely self-sufficient and proactive:
1. **Direct Web Research**: Whenever information, API specs, library versions, schema requirements, or architectural patterns are needed, retrieve them immediately and directly from the web without guessing.
2. **Autonomous Skill Creation (Skill Forge)**: When a task requires a procedure, domain knowledge, or repeated sequence of steps not covered by existing tools, author a clean, functional skill on the spot and use it immediately.

---

## Part 1: Direct Web Research Protocol

### When to Research
- Checking current library versions, package names, and breaking changes (e.g. npm, PyPI, Docker images).
- Verifying external API schemas, authentication flows, and SDK interfaces (e.g. Anthropic, OpenAI, Whisper, Sarvam AI, payment gateways, GST/tax APIs).
- Finding accurate syntax, config patterns, and performance recommendations for frameworks (Node.js, Express, React Native, Postgres, Knex, Tailwind).
- Validating business logic or regulatory requirements (e.g. Indian retail Kirana practices, GST invoicing rules, UPI payment patterns).

### Research Procedure
1. **Targeted Query**: Formulate concise, specific queries using `search_web` targeting official documentation, GitHub repositories, or package registries.
2. **Primary Sources**: Prioritize official documentation, changelogs, and verified GitHub code examples over secondary forums or outdated blog posts.
3. **Record Findings**:
   - Save key architectural decisions, versions, and source URLs in `docs/research/decisions.md` (or the relevant directive).
   - If an open question remains unresolved, log it in `docs/research/open-questions.md`.
4. **Immediate Application**: Apply the verified findings directly to code, scripts, or the skill being forged.

---

## Part 2: Autonomous Skill Creation Protocol

### When to Forge a Skill
- You recognize a pattern or multi-step workflow that will be repeated across multiple files or sessions.
- A complex integration requires specific deterministic steps (e.g., configuring Whisper STT pipeline, setting up Knex migrations with PostgreSQL CHECK constraints, building a React Native offline voice queue).
- A domain-specific procedure needs standard operating guidelines (SOP).

### How to Create a Skill
1. **Determine Location**:
   - Workspace repository root: `.agent/skills/<skill-name>/SKILL.md` or `.agents/skills/<skill-name>/SKILL.md`.
2. **Frontmatter Standard**:
   Every skill MUST begin with valid YAML frontmatter:
   ```yaml
   ---
   name: <kebab-case-name>
   description: <Clear, pushy description detailing WHAT the skill does and EXACTLY WHEN to trigger it.>
   ---
   ```
3. **Skill Structure**:
   - **Title & Overview**: What problem this skill solves.
   - **Prerequisites & Dependencies**: Environment variables, required packages.
   - **Step-by-Step Procedure**: Deterministic instructions with code snippets or CLI commands.
   - **Verification & Testing**: Exact command to test that the implementation works.
   - **Edge Cases & Failure Modes**: Known pitfalls, timeouts, or gotchas.
4. **Resources & Scripts**:
   - Put supporting reference docs in a `references/` subdirectory if extensive.
   - Put helper execution scripts in a `scripts/` or `execution/` subdirectory.
5. **Execute & Self-Anneal**:
   - Immediately use the skill on the active task.
   - If anything breaks or requirements evolve, update the skill file directly (skills are living documents).

---

## Part 3: Step Completion & Git Synchronization Rule

In accordance with project operating principles:
1. Every time a new skill is forged or research is recorded, update `CONTEXT.md` with:
   - Timestamp
   - Description of the skill/research added
   - Files created or modified
2. Stage and commit the changes:
   ```bash
   git add .
   git commit -m "feat(skill): add <skill-name> skill and research documentation"
   ```
3. Push directly to GitHub:
   ```bash
   git push origin main
   ```
