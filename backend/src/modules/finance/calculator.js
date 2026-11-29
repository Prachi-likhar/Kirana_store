/**
 * Pure P&L and cashflow computation following spec/07-finance-rules.md:
 * - Revenue = active sales totalPaise (cash + upi + credit)
 * - Gross profit = Revenue - actual COGS
 * - Net profit = Gross profit - active expenses - net salaries & bonuses paid
 * - Cashflow = sum(payments in) - sum(payments out)
 * - Every metric carries kind: 'actual'
 */
export function computePnlMetrics({
  salesTotalPaise = 0,
  cogsPaise = 0,
  expensesPaise = 0,
  salariesPaise = 0,
  cashInPaise = 0,
  cashOutPaise = 0,
}) {
  const grossProfitPaise = salesTotalPaise - cogsPaise;
  const netProfitPaise = grossProfitPaise - expensesPaise - salariesPaise;
  const netCashflowPaise = cashInPaise - cashOutPaise;

  return {
    revenue: { amountPaise: salesTotalPaise, kind: 'actual' },
    cogs: { amountPaise: cogsPaise, kind: 'actual' },
    grossProfit: { amountPaise: grossProfitPaise, kind: 'actual' },
    expenses: { amountPaise: expensesPaise, kind: 'actual' },
    salaries: { amountPaise: salariesPaise, kind: 'actual' },
    netProfit: { amountPaise: netProfitPaise, kind: 'actual' },
    cashIn: { amountPaise: cashInPaise, kind: 'actual' },
    cashOut: { amountPaise: cashOutPaise, kind: 'actual' },
    netCashflow: { amountPaise: netCashflowPaise, kind: 'actual' },
  };
}
