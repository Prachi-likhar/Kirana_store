# 07 Finance rules (hard rules, unit-tested)
1. Credit sale = revenue recognised, NOT cash. Increases receivable.
2. Customer repayment (khata_payment) = cash in, reduces receivable only. NOT revenue.
3. Supplier purchase on credit increases payable. Supplier payment = cash out, reduces payable only. NOT an expense.
4. Gross profit = revenue (sales total) - actual COGS (qty * unit cost at sale time). Never use estimated cost.
5. Net profit = gross profit - expenses - salaries paid (net salary + bonus recognised in the month; advances are NOT expenses until recovered/settled - document choice).
6. No double counting: a payment row is never also an expense; purchases are inventory (COGS happens on sale), not expenses.
7. Every number returned carries `kind: "actual" | "estimate"`. Estimates (forecasts, projected stock-out dates) live in separate fields/sections.
8. Forecast/insight endpoints return 422 INSUFFICIENT_DATA when the shop has < 30 days of sales history.
9. Cash position = sum(payments in) - sum(payments out). Receivables/payables = sums of their ledgers.
10. All sums in integer paise; use BigInt or Number only if < 2^53 and assert; never float math on money.
Required unit tests: credit sale then repayment (revenue vs cash), supplier credit purchase then payment, COGS vs net profit with expenses+salaries, reversal restores numbers, no double count, estimate labelling, <30 days refusal.
