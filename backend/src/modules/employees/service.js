import bcrypt from 'bcryptjs';
import { db } from '../../db/knex.js';
import { withTransaction } from '../../db/tx.js';
import { ROLES } from '../../config/constants.js';
import { notFound } from '../../lib/errors.js';
import { todayInTz } from '../../lib/dates.js';
import { writeAuditLog } from '../../lib/audit.js';
import * as authRepo from '../auth/repo.js';
import * as repo from './repo.js';

export async function list(ctx, pagination) {
  return repo.listEmployees(db, ctx, pagination);
}

export async function getById(ctx, id) {
  const emp = await repo.findEmployeeById(db, ctx, id);
  if (!emp) throw notFound('Employee not found');
  return emp;
}

export async function create(ctx, { name, phone, pin, joinedOn }) {
  return withTransaction(async (trx) => {
    let userId = null;
    if (pin) {
      const pinHash = await bcrypt.hash(pin, 10);
      const user = await authRepo.createUser(trx, {
        shopId: ctx.shopId,
        name,
        phone,
        pinHash,
        role: ROLES.EMPLOYEE,
      });
      userId = user.id;
    }

    const emp = await repo.createEmployee(trx, ctx, {
      userId,
      name,
      phone,
      joinedOn: joinedOn || todayInTz(ctx.tz),
    });

    await writeAuditLog(trx, ctx, {
      action: 'create',
      entityType: 'employee',
      entityId: emp.id,
      after: emp,
    });

    return emp;
  });
}

export async function update(ctx, id, input) {
  return withTransaction(async (trx) => {
    const existing = await repo.findEmployeeById(trx, ctx, id);
    if (!existing) throw notFound('Employee not found');

    const patch = {};
    if (input.name !== undefined) patch.name = input.name;
    if (input.phone !== undefined) patch.phone = input.phone;
    if (input.isActive !== undefined) patch.is_active = input.isActive;

    const updated = await repo.updateEmployee(trx, ctx, id, patch);
    await writeAuditLog(trx, ctx, {
      action: 'update',
      entityType: 'employee',
      entityId: id,
      before: existing,
      after: updated,
    });
    return updated;
  });
}

export async function setSalaryStructure(ctx, employeeId, input) {
  return withTransaction(async (trx) => {
    const existing = await repo.findEmployeeById(trx, ctx, employeeId);
    if (!existing) throw notFound('Employee not found');

    const structure = await repo.upsertSalaryStructure(trx, ctx, employeeId, {
      ...input,
      effectiveFrom: input.effectiveFrom || todayInTz(ctx.tz),
    });

    await writeAuditLog(trx, ctx, {
      action: 'set_salary_structure',
      entityType: 'salary_structure',
      entityId: structure.id,
      after: structure,
    });

    return structure;
  });
}
