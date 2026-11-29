# 03 Pages (owner)
Bottom nav (5 items max) + "More" sheet: Dashboard, Inventory, Khata, Sales, More(Purchases, Employees, Finance, Insights, Notifications, Settings). Assistant = the mic + a chat-like history page. Each page: big title, one primary action, skeleton loaders, empty states with a "बोलकर जोड़ें" hint.
- Dashboard: today's sales, cash, receivable (udhar), payable, low-stock count, overdue udhar list, 7-day sales chart. All numbers from `/finance/summary`; show `kind` badge "अनुमान" for estimates.
- Inventory: searchable list (fuzzy via `/products/search`), stock level chips (ok/low/out), add product form, stock-in, adjustments, transactions history.
- Sales: new sale (product picker, qty, payment mode cash/upi/credit with customer), list, reverse.
- Purchases: supplier, lines, paid amount, list.
- Khata: customers with balances, ledger per customer, record credit/payment, overdue filter; same-name customers show phone last-4.
- Employees: list, attendance grid (tap to mark), leave requests approve/reject, salary structure, payroll calculate (show FULL breakdown), pay, advances.
- Finance: P&L (gross/net with COGS, expenses, salaries), cashflow, receivables/payables; charts.
- Insights: reorder suggestions, movers, forecast (show the "30 दिन का डेटा चाहिए" message on 422).
- Notifications: list + preferences.
- Settings: language, TTS on/off, alert thresholds, payroll policy, timezone, logout.
# Employee
Home: today's attendance, month attendance, leave balance + request form, latest salary + breakdown, advances, deductions. Nothing else. Router guard blocks owner routes; 403 handled gracefully.
