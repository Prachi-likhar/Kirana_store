# frontend/web - Antigravity instruction pack

How to use:
1. Extract this zip at the PROJECT ROOT. Extract all three packs into the same root; they merge into exactly two top-level folders: `backend/` and `frontend/` (with `frontend/web` and `frontend/app`).
2. Open `frontend/web/` as the Antigravity workspace (or the root, with this package as the active scope).
3. Antigravity reads `AGENTS.md` and `.agent/` automatically. If your version uses a different rules folder, copy `.agent/rules` content into its Rules panel.
4. Paste your first prompt. The agent will follow `.agent/workflows/review-prompt.md`: read `docs/PROGRESS.md` and `docs/research/`, plan, build, run the final error check, then update the logs.
5. Build order: backend first until "contract frozen" appears in `backend/docs/PROGRESS.md`; web and app can start with mocked APIs.
