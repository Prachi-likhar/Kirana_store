import { daysInMonth } from '../../lib/dates.js';

function roundHalfUp(numerator, denominator) {
  return Math.floor((numerator + Math.floor(denominator / 2)) / denominator);
}

/**
 * Pure payroll breakdown calculator.
 * Enforces owner-configured rules from salary_structures and shops.settings.payrollPolicy.
 */
export function computePayrollBreakdown({
  employeeId,
  periodMonth,
  structure,
  attendanceRows,
  outstandingAdvancePaise = 0,
  recoverAdvancePaise = 0,
  bonusPaise = 0,
  policy = {},
}) {
  const yearMonth = periodMonth.slice(0, 7);
  const daysInPeriod = daysInMonth(yearMonth);
  const halfDayFactor = typeof policy.halfDayFactor === 'number' ? policy.halfDayFactor : 0.5;
  const divisor = policy.monthlyDivisor === 30 ? 30 : daysInPeriod;

  let presentDays = 0;
  let halfDays = 0;
  let paidLeaveDays = 0;
  let unpaidLeaveDays = 0;
  let absentDays = 0;

  for (const row of attendanceRows) {
    if (row.status === 'present') presentDays += 1;
    else if (row.status === 'half_day') halfDays += 1;
    else if (row.status === 'paid_leave') paidLeaveDays += 1;
    else if (row.status === 'unpaid_leave') unpaidLeaveDays += 1;
    else if (row.status === 'absent') absentDays += 1;
  }

  const basePaise = Number(structure.base_paise);
  const perDayRatePaise =
    structure.wage_type === 'daily' ? basePaise : roundHalfUp(basePaise, divisor);

  const deductions = [];
  let grossPaise = 0;

  if (structure.wage_type === 'daily') {
    const payableUnits = presentDays + paidLeaveDays + halfDays * halfDayFactor;
    grossPaise = Math.round(payableUnits * perDayRatePaise);
  } else {
    grossPaise = basePaise;
    const unpaidUnits = unpaidLeaveDays + absentDays + halfDays * (1 - halfDayFactor);
    if (unpaidUnits > 0) {
      const leaveDeduction = Math.round(unpaidUnits * perDayRatePaise);
      deductions.push({
        label: 'Unpaid Leave / Absence',
        amountPaise: leaveDeduction,
        rule: `${unpaidUnits} day(s) @ ${perDayRatePaise} paise/day`,
      });
    }
  }

  const totalDeductionsPaise = deductions.reduce((sum, d) => sum + d.amountPaise, 0);
  const advancesRecoveredPaise = Math.min(
    Math.max(0, recoverAdvancePaise),
    Math.max(0, outstandingAdvancePaise),
  );
  const netPaise = Math.max(
    0,
    grossPaise - totalDeductionsPaise - advancesRecoveredPaise + Math.max(0, bonusPaise),
  );

  return {
    employeeId,
    period: yearMonth,
    daysInPeriod,
    presentDays,
    halfDays,
    paidLeaveDays,
    unpaidLeaveDays,
    absentDays,
    perDayRatePaise,
    grossPaise,
    deductions,
    advancesRecoveredPaise,
    bonusPaise: Math.max(0, bonusPaise),
    netPaise,
    notes: [],
  };
}
