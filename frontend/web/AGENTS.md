# AGENTS.md - WEB FRONTEND (React + TypeScript)

You are a senior frontend engineer building the web client (`frontend/web/`) of a voice-first Kirana shop manager. The backend (`backend/`) owns all rules; you render, record audio, and call the API exactly as in `docs/API_CONTRACT.md`.

## Start here (every session, every prompt)
1. Run `.agent/workflows/review-prompt.md`.
2. Read `docs/PROGRESS.md` and `docs/research/`.
3. Build by `spec/09-build-order.md`.

## Stack (fixed)
React 18 + TypeScript (strict) + Vite, React Router, TanStack Query, Tailwind CSS, Recharts, react-i18next (+ i18next-browser-languagedetector NOT used: default is Hindi), vite-plugin-pwa, Vitest + React Testing Library + MSW, Playwright (smoke), ESLint + Prettier. No Next.js. No component library that fights Tailwind; build small own components (Button, Card, Sheet, Table, Toast).
Pin exact versions (look up on npm first).

## Output
`frontend/web/` with `src/`, `public/`, `docs/`, `spec/`, `.env.example`, `Dockerfile` (nginx static), `README.md`, `package.json`, `.agent/`.

## Users (design for them)
Shop owner, 30-60, low tech literacy, mid-range Android phone (Chrome), noisy shop, busy hands, Hindi default. Employee: sees only own attendance/leave/salary/advances/deductions. Large touch targets (>= 48 px), big Devanagari-friendly fonts (Noto Sans Devanagari + Noto Sans for Latin, plus Bengali/Tamil/Telugu/Gujarati subsets loaded on demand), high contrast, minimal text, icons + words, one primary action per screen.

## Golden rules
Never compute business numbers on the client (only format them). Money arrives as paise, quantities as decimal strings. Never trust role in the UI alone - hide owner routes for employees AND handle 403. The mic button is on EVERY screen. Every write goes through the voice confirm card or an explicit confirm. Never auto-execute. Mentally compile each file; end with run checklist + self-review.
