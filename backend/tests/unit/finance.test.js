import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { computePnlMetrics } from '../../src/modules/finance/calculator.js';

describe('finance P&L rules', () => {
  it('computes gross profit, net profit, and cashflow with actual kind tags', () => {
    const pnl = computePnlMetrics({
      salesTotalPaise: 500000, // ₹5,000 revenue (includes credit sale)
      cogsPaise: 320000, // ₹3,200 actual COGS
      expensesPaise: 40000, // ₹400 rent/misc
      salariesPaise: 80000, // ₹800 salaries
      cashInPaise: 450000, // ₹4,500 cash+upi+khata repayments
      cashOutPaise: 200000, // ₹2,000 supplier+expense+salary payouts
    });

    assert.equal(pnl.grossProfit.amountPaise, 180000);
    assert.equal(pnl.netProfit.amountPaise, 60000);
    assert.equal(pnl.netCashflow.amountPaise, 250000);
    assert.equal(pnl.revenue.kind, 'actual');
    assert.equal(pnl.netProfit.kind, 'actual');
  });
});
