import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { computePayrollBreakdown } from '../../src/modules/payroll/calculator.js';

describe('payroll calculator', () => {
  it('computes monthly salary with unpaid absences, half days, advance recovery, and bonus', () => {
    const breakdown = computePayrollBreakdown({
      employeeId: 'emp-1',
      periodMonth: '2026-11',
      structure: { wage_type: 'monthly', base_paise: 1500000 }, // ₹15,000
      attendanceRows: [
        { status: 'present' },
        { status: 'absent' },
        { status: 'half_day' },
      ],
      outstandingAdvancePaise: 300000,
      recoverAdvancePaise: 100000, // ₹1,000 recovery
      bonusPaise: 50000, // ₹500 bonus
      policy: { monthlyDivisor: 30, halfDayFactor: 0.5 },
    });

    // per day = 15,000 / 30 = ₹500 (50000 paise)
    assert.equal(breakdown.perDayRatePaise, 50000);
    assert.equal(breakdown.grossPaise, 1500000);
    // 1 absent + 0.5 half day = 1.5 days * 50000 = 75000 paise
    assert.equal(breakdown.deductions[0].amountPaise, 75000);
    assert.equal(breakdown.advancesRecoveredPaise, 100000);
    assert.equal(breakdown.bonusPaise, 50000);
    // net = 1500000 - 75000 - 100000 + 50000 = 1375000
    assert.equal(breakdown.netPaise, 1375000);
  });

  it('computes daily-wage salary strictly from payable days', () => {
    const breakdown = computePayrollBreakdown({
      employeeId: 'emp-2',
      periodMonth: '2026-11',
      structure: { wage_type: 'daily', base_paise: 40000 }, // ₹400/day
      attendanceRows: [
        { status: 'present' },
        { status: 'present' },
        { status: 'paid_leave' },
        { status: 'half_day' },
        { status: 'absent' },
      ],
    });

    // 2 present + 1 paid_leave + 0.5 half_day = 3.5 * 40000 = 140000
    assert.equal(breakdown.grossPaise, 140000);
    assert.equal(breakdown.netPaise, 140000);
  });
});
