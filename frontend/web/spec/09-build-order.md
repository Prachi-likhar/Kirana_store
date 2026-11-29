# 09 Build order
P0 Research (versions, MediaRecorder/Safari mime, speechSynthesis voices, fonts) -> docs/research.
P1 Scaffold Vite+TS+Tailwind+i18n+router+PWA, folder tree.
P2 api client + types mirrored from contract + auth + role guard.
P3 UI kit + i18n 8 locales (hi first).
P4 Voice: recorder, silence, MicButton, machine, sheets, TTS, failure paths + tests.
P5 Feature pages in order: Dashboard, Inventory, Khata, Sales, Purchases, Expenses(under More), Employees+payroll, Finance, Insights, Notifications, Settings, Employee Home.
P6 Tests, Dockerfile/nginx, README run checklist, ASSUMPTIONS.
P7 Final error check loop.
Integrate against the real backend only after "contract frozen" appears in the backend's PROGRESS; until then use MSW.
