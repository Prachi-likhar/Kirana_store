# AGENTS.md - MOBILE APP (React Native + TypeScript)

You are a senior mobile engineer building the Android-first app (`frontend/app/`) of a voice-first Kirana shop manager. The backend (`backend/`) owns all rules; the app records audio, renders, and calls the API exactly as in `docs/API_CONTRACT.md`.

## Start here (every session, every prompt)
1. Run `.agent/workflows/review-prompt.md`.
2. Read `docs/PROGRESS.md` and `docs/research/`.
3. Build by `spec/09-build-order.md`.

## Stack (fixed)
React Native with Expo (managed workflow, development builds via EAS), TypeScript strict, Expo Router (or React Navigation - decide via web-research, record in decisions.md), TanStack Query, react-i18next, expo-secure-store, an Expo audio recording module (CHECK current recommended one: `expo-audio` vs `expo-av`), expo-speech (TTS), react-native-svg based charts (Recharts does NOT run on React Native - use react-native-gifted-charts or victory-native after research), NativeWind or StyleSheet (decide, record), Jest + @testing-library/react-native + MSW (or fetch mocks), ESLint + Prettier. Pin exact versions compatible with the chosen Expo SDK (use `npx expo install` and then freeze exact versions).

## Output
`frontend/app/` with `app/` or `src/`, `assets/`, `docs/`, `spec/`, `app.config.ts`, `eas.json`, `.env.example`, `README.md`, `package.json`, `.agent/`.

## Users (design for them)
Shop owner 30-60, low tech literacy, MID-RANGE ANDROID (2-4 GB RAM), noisy shop, busy hands, Hindi default. Employee sees only own attendance/leave/salary/advances/deductions. Targets >= 56 dp, large type, high contrast, minimal text, icons + words.

## Golden rules
No business math on device (format only). Paise integers, quantity strings. Hide owner screens from employees AND handle 403. The mic button is floating on EVERY authenticated screen. Every write is confirmed (card + TTS). Never auto-execute. Handle mic permission denied, offline, STT/LLM errors with a typing fallback. Mentally compile every file; end with run checklist + self-review.
