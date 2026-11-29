import { db } from '../../db/knex.js';
import { withTransaction, scoped } from '../../db/tx.js';
import { AppError, notFound } from '../../lib/errors.js';
import { writeAuditLog } from '../../lib/audit.js';
import * as employeesRepo from '../employees/repo.js';

function mapLeaveRequest(row) {
  return {
    id: row.id,
    employeeId: row.employee_id,
    fromDate: row.from_date,
    toDate: row.to_date,
    reason: row.reason,
    status: row.status,
    decidedBy: row.decided_by,
    createdAt: row.created_at,
  };
}

export async function listRequests(ctx, { employeeId, status } = {}) {
  const base = scoped(db, 'leave_requests', ctx);
  if (employeeId) base.where({ employee_id: employeeId });
  if (status) base.where({ status });
  const rows = await base.orderBy('created_at', 'desc');
  return rows.map(mapLeaveRequest);
}

export async function createRequest(ctx, employeeId, { fromDate, toDate, reason }) {
  if (toDate < fromDate) {
    throw new AppError('VALIDATION_FAILED', 'toDate must be >= fromDate', 400);
  }
  return withTransaction(async (trx) => {
    const emp = await employeesRepo.findEmployeeById(trx, ctx, employeeId);
    if (!emp) throw notFound('Employee not found');

    const [row] = await trx('leave_requests')
      .insert({
        shop_id: ctx.shopId,
        employee_id: employeeId,
        from_date: fromDate,
        to_date: toDate,
        reason: reason || null,
        status: 'pending',
      })
      .returning('*');

    await writeAuditLog(trx, ctx, {
      action: 'create_leave_request',
      entityType: 'leave_request',
      entityId: row.id,
      after: row,
    });

    return mapLeaveRequest(row);
  });
}

export async function decideRequest(ctx, id, { status }) {
  return withTransaction(async (trx) => {
    const existing = await scoped(trx, 'leave_requests', ctx).where({ id }).first();
    if (!existing) throw notFound('Leave request not found');
    if (existing.status !== 'pending') {
      throw new AppError('CONFLICT', 'Leave request already decided', 409);
    }

    const [updated] = await scoped(trx, 'leave_requests', ctx)
      .where({ id })
      .update({ status, decided_by: ctx.userId, updated_at: trx.fn.now() })
      .returning('*');

    await writeAuditLog(trx, ctx, {
      action: 'decide_leave_request',
      entityType: 'leave_request',
      entityId: id,
      before: { status: existing.status },
      after: { status: updated.status },
    });

    return mapLeaveRequest(updated);
  });
}

export async function getLeaveBalance(ctx, employeeId, year) {
  const row = await scoped(db, 'leave_balances', ctx)
    .where({ employee_id: employeeId, year })
    .first();
  return {
    employeeId,
    year,
    paidTotal: row ? String(row.paid_total) : '0',
    paidUsed: row ? String(row.paid_used) : '0',
  };
}
