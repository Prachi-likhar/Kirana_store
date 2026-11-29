# 14 Build order (tick each in docs/PROGRESS.md)
P0 Research: STT provider comparison, Anthropic model/SDK check, number words, versions pinned (record in docs/research).
P1 Architecture doc + folder tree.
P2 Migrations 001-011 (apply on empty DB, test `down`).
P3 Core libs (money, qty, dates, text, errors, audit, idempotency) + unit tests.
P4 Auth, tenancy, RBAC + tests.
P5 Products, stock, customers/khata, suppliers, purchases, sales, expenses + tests.
P6 Employees, attendance, leave, payroll + tests.
P7 Finance, insights, alerts, notifications + tests.
P8 Voice: providers -> schema -> interpreter -> resolver -> executor -> undo -> utterance tests.
P9 Seed + seed assertions.
P10 Docker, README run checklist, ASSUMPTIONS self-review.
P11 Final error check loop (workflows/final-error-check.md).
After P5 and P8 publish "contract frozen" in docs/PROGRESS.md so frontends can integrate.
