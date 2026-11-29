import { scoped } from '../../db/tx.js';

function mapEmployee(row) {
  if (!row) return null;
  return {
    id: row.id,
    shopId: row.shop_id,
    userId: row.user_id,
    name: row.name,
    phone: row.phone,
    joinedOn: row.joined_on,
    isActive: row.is_active,
    createdAt: row.created_at,
  };
}

export async function listEmployees(trx, ctx, { limit, offset }) {
  const base = scoped(trx, 'employees', ctx).where({ is_active: true });
  const [{ count }] = await base.clone().count('id as count');
  const rows = await base.clone().orderBy('name', 'asc').limit(limit).offset(offset);
  return { items: rows.map(mapEmployee), total: Number(count) };
}

export async function findEmployeeById(trx, ctx, id) {
  const row = await scoped(trx, 'employees', ctx).where({ id }).first();
  return mapEmployee(row);
}

export async function createEmployee(trx, ctx, data) {
  const [row] = await trx('employees')
    .insert({
      shop_id: ctx.shopId,
      user_id: data.userId || null,
      name: data.name,
      phone: data.phone,
      joined_on: data.joinedOn,
    })
    .returning('*');
  return mapEmployee(row);
}

export async function updateEmployee(trx, ctx, id, patch) {
  const [row] = await scoped(trx, 'employees', ctx)
    .where({ id })
    .update({ ...patch, updated_at: trx.fn.now() })
    .returning('*');
  return mapEmployee(row);
}

export async function upsertSalaryStructure(trx, ctx, employeeId, data) {
  // Close any currently active structure before inserting the new one
  await scoped(trx, 'salary_structures', ctx)
    .where({ employee_id: employeeId })
    .whereNull('effective_to')
    .update({ effective_to: data.effectiveFrom, updated_at: trx.fn.now() });

  const [row] = await trx('salary_structures')
    .insert({
      shop_id: ctx.shopId,
      employee_id: employeeId,
      wage_type: data.wageType,
      base_paise: data.basePaise,
      paid_leave_per_month: data.paidLeavePerMonth ?? 2,
      deduction_rules: data.deductionRules || {},
      bonus_rules: data.bonusRules || {},
      effective_from: data.effectiveFrom,
      effective_to: null,
    })
    .returning('*');

  return {
    id: row.id,
    employeeId: row.employee_id,
    wageType: row.wage_type,
    basePaise: Number(row.base_paise),
    paidLeavePerMonth: row.paid_leave_per_month,
    deductionRules: row.deduction_rules,
    bonusRules: row.bonus_rules,
    effectiveFrom: row.effective_from,
  };
}

export async function getActiveSalaryStructure(trx, ctx, employeeId) {
  return scoped(trx, 'salary_structures', ctx)
    .where({ employee_id: employeeId })
    .whereNull('effective_to')
    .first();
}
