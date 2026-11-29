# 00 Overview
Product: a mobile-first (Android) voice assistant + dashboard for small and medium business owners across all verticals (Kirana/grocery, retail, pharmacy, apparel, electronics, wholesale, services, etc.) with low tech literacy, busy hands, multi-language support (Hindi/Hinglish/English default), and configurable business profiles. Employees get a restricted self-service view.
Your job: the Node/Express API that powers web (React TS) and app (React Native). The clients are thin: ALL business rules, validation, permissions, money math, business-type adaptation, and voice interpretation live here.

Deliverables: 1) architecture doc `docs/ARCHITECTURE.md` with folder tree and an STT provider comparison table (accuracy, latency under 2 s, cost, hosting) 2) migrations 3) modules 4) tests 5) seed 6) README with run checklist 7) `docs/ASSUMPTIONS.md` self-review.

Definition of done for any task: lint passes, tests pass, `docker compose up` boots, migrations apply on an empty DB, seed runs, contract matches `docs/API_CONTRACT.md`.
