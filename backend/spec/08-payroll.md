# 08 Payroll
Owner-configured policy ONLY (stored in `salary_structures` + `shops.settings.payrollPolicy`). Never invent rules.
Inputs: wage type (monthly | daily), base, paid leaves per month, unpaid leave treatment, half-day factor (default 0.5, owner-editable), advances outstanding, deduction rules, bonus rules.
`POST /payroll/calculate` returns a FULL breakdown and writes nothing:
`{employeeId, period, daysInPeriod, presentDays, halfDays, paidLeaveDays, unpaidLeaveDays, absentDays, perDayRatePaise, grossPaise, deductions:[{label, amountPaise, rule}], advancesRecoveredPaise, bonusPaise, netPaise, notes:[]}`
Rounding: round half up to whole paise per line, document it. Daily-wage: gross = payable days * daily rate. Monthly: per day = base / policy divisor (30 or calendar days, owner setting).
`POST /payroll/pay` re-calculates server-side, writes `salary_payments` (breakdown jsonb), updates `salary_advances.recovered_paise`, writes `payments(out, party_type=salary)` and audit. One payment per employee per month (UNIQUE), correction = reversing entry.
Employees read ONLY their own via `/me/salary` (never other staff, never analytics).
