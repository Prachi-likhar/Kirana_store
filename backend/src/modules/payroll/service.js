import { db } from '../../db/knex.js';
import { withTransaction, scoped } from '../../db/tx.js';
import { AppError, notFound } from '../../lib/errors.js';
import { periodMonthStart, todayInTz } from '../../lib/dates.js';
import { writeAuditLog } from '../../lib/audit.js';
import * as employeesRepo from '../employees/repo.js';
import { computePayrollBreakdown } from './calculator.js';

async function loadPayrollInputs(trx, ctx, { employeeId, periodMonth, recoverAdvancePaise, bonusPaise }) {
  const emp = await employeesRepo.findEmployeeById(trx, ctx, employeeId);
  if (!emp) throw notFound('Employee not found');

  const structure = await employeesRepo.getActiveSalaryStructure(trx, ctx, employeeId);
  if (!structure) {
    throw new AppError('NOT_FOUND', 'No active salary structure for employee', 404);
  }

  const shop = await trx('shops').where({ id: ctx.shopId }).first();
  const policy = shop?.settings?.payrollPolicy || {};

  const yearMonth = periodMonth.slice(0, 7);
  const attendanceRows = await scoped(trx, 'attendance', ctx)
    .where({ employee_id: employeeId })
    .whereRaw("to_char(date, 'YYYY-MM') = ?", [yearMonth]);

  const advances = await scoped(trx, 'salary_advances', ctx)
    .where({ employee_id: employeeId })
    .whereRaw('recovered_paise < amount_paise')
    .orderBy('given_on', 'asc');

  const outstandingAdvancePaise = advances.reduce(
    (sum, a) => sum + (Number(a.amount_paise) - Number(a.recovered_paise)),
    0,
  );

  const breakdown = computePayrollBreakdown({
    employeeId,
    periodMonth: yearMonth,
    structure,
    attendanceRows,
    outstandingAdvancePaise,
    recoverAdvancePaise: recoverAdvancePaise ?? 0,
    bonusPaise: bonusPaise ?? 0,
    policy,
  });

  return { breakdown, advances };
}

export async function calculate(ctx, input) {
  const { breakdown } = await loadPayrollInputs(db, ctx, input);
  return breakdown;
}

export async function pay(ctx, { employeeId, periodMonth, recoverAdvancePaise = 0, bonusPaise = 0, mode = 'cash', paidOn }) {
  return withTransaction(async (trx) => {
    const periodDate = periodMonthStart(periodMonth);
    const existing = await scoped(trx, 'salary_payments', ctx)
      .where({ employee_id: employeeId, period_month: periodDate })
      .first();
    if (existing) {
      throw new AppError('CONFLICT', 'Salary already paid for this employee and period', 409);
    }

    const { breakdown, advances } = await loadPayrollInputs(trx, ctx, {
      employeeId,
      periodMonth,
      recoverAdvancePaise,
      bonusPaise,
    });

    const totalDeductions = breakdown.deductions.reduce((s, d) => s + d.amountPaise, 0);
    const date = paidOn || todayInTz(ctx.tz);

    // Recover advances FIFO
    let remainingToRecover = breakdown.advancesRecoveredPaise;
    for (const adv of advances) {
      if (remainingToRecover <= 0) break;
      const avail = Number(adv.amount_paise) - Number(adv.recovered_paise);
      const take = Math.min(avail, remainingToRecover);
      await scoped(trx, 'salary_advances', ctx)
        .where({ id: adv.id })
        .update({
          recovered_paise: Number(adv.recovered_paise) + take,
          updated_at: trx.fn.now(),
        });
      remainingToRecover -= take;
    }

    const [salaryPayment] = await trx('salary_payments')
      .insert({
        shop_id: ctx.shopId,
        employee_id: employeeId,
        period_month: periodDate,
        gross_paise: breakdown.grossPaise,
        deductions_paise: totalDeductions,
        advances_recovered_paise: breakdown.advancesRecoveredPaise,
        bonus_paise: breakdown.bonusPaise,
        net_paise: breakdown.netPaise,
        breakdown: JSON.stringify(breakdown),
        paid_on: date,
      })
      .returning('*');

    if (breakdown.netPaise > 0) {
      await trx('payments').insert({
        shop_id: ctx.shopId,
        direction: 'out',
        party_type: 'salary',
        party_id: employeeId,
        mode,
        amount_paise: breakdown.netPaise,
        paid_on: date,
        ref_type: 'salary_payment',
        ref_id: salaryPayment.id,
        created_by: ctx.userId,
      });
    }

    await writeAuditLog(trx, ctx, {
      action: 'payroll_pay',
      entityType: 'salary_payment',
      entityId: salaryPayment.id,
      after: breakdown,
    });

    return {
      id: salaryPayment.id,
      ...breakdown,
      paidOn: salaryPayment.paid_on,
    };
  });
}

export async function recordAdvance(ctx, { employeeId, amountPaise, givenOn, note }) {
  return withTransaction(async (trx) => {
    const emp = await employeesRepo.findEmployeeById(trx, ctx, employeeId);
    if (!emp) throw notFound('Employee not found');

    const date = givenOn || todayInTz(ctx.tz);
    const [adv] = await trx('salary_advances')
      .insert({
        shop_id: ctx.shopId,
        employee_id: employeeId,
        amount_paise: amountPaise,
        given_on: date,
        note: note || null,
      })
      .returning('*');

    await trx('payments').insert({
      shop_id: ctx.shopId,
      direction: 'out',
      party_type: 'salary',
      party_id: employeeId,
      mode: 'cash',
      amount_paise: amountPaise,
      paid_on: date,
      ref_type: 'salary_advance',
      ref_id: adv.id,
      note: note || 'Salary advance',
      created_by: ctx.userId,
    });

    await writeAuditLog(trx, ctx, {
      action: 'salary_advance',
      entityType: 'salary_advance',
      entityId: adv.id,
      after: adv,
    });

    return {
      id: adv.id,
      employeeId: adv.employee_id,
      amountPaise: Number(adv.amount_paise),
      recoveredPaise: Number(adv.recovered_paise),
      givenOn: adv.given_on,
      note: adv.note,
    };
  });
}

export async function getMySalary(ctx, employeeId) {
  const rows = await scoped(db, 'salary_payments', ctx)
    .where({ employee_id: employeeId })
    .orderBy('period_month', 'desc');
  return rows.map((r) => ({
    id: r.id,
    periodMonth: r.period_month,
    grossPaise: Number(r.gross_paise),
    deductionsPaise: Number(r.deductions_paise),
    advancesRecoveredPaise: Number(r.advances_recovered_paise),
    bonusPaise: Number(r.bonus_paise),
    netPaise: Number(r.net_paise),
    breakdown: r.breakdown,
    paidOn: r.paid_on,
  }));
}

export async function getMyAdvances(ctx, employeeId) {
  const rows = await scoped(db, 'salary_advances', ctx)
    .where({ employee_id: employeeId })
    .orderBy('given_on', 'desc');
  return rows.map((r) => ({
    id: r.id,
    amountPaise: Number(r.amount_paise),
    recoveredPaise: Number(r.recovered_paise),
    givenOn: r.given_on,
    note: r.note,
  }));
}
