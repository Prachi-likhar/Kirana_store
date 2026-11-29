import { db } from '../../db/knex.js';
import { withTransaction, scoped } from '../../db/tx.js';
import { notFound } from '../../lib/errors.js';
import { todayInTz } from '../../lib/dates.js';
import { writeAuditLog } from '../../lib/audit.js';
import * as employeesRepo from '../employees/repo.js';

function mapAttendance(row) {
  return {
    id: row.id,
    employeeId: row.employee_id,
    date: row.date,
    status: row.status,
    markedBy: row.marked_by,
  };
}

export async function mark(ctx, { employeeId, date, status }) {
  return withTransaction(async (trx) => {
    const emp = await employeesRepo.findEmployeeById(trx, ctx, employeeId);
    if (!emp) throw notFound('Employee not found');

    const targetDate = date || todayInTz(ctx.tz);
    const [row] = await trx('attendance')
      .insert({
        shop_id: ctx.shopId,
        employee_id: employeeId,
        date: targetDate,
        status,
        marked_by: ctx.userId,
      })
      .onConflict(['shop_id', 'employee_id', 'date'])
      .merge({ status, marked_by: ctx.userId, updated_at: trx.fn.now() })
      .returning('*');

    await writeAuditLog(trx, ctx, {
      action: 'mark_attendance',
      entityType: 'attendance',
      entityId: row.id,
      after: { employeeId, date: targetDate, status },
    });

    return mapAttendance(row);
  });
}

export async function listByMonth(ctx, { employeeId, month }) {
  const base = scoped(db, 'attendance', ctx);
  if (employeeId) base.where({ employee_id: employeeId });
  if (month) {
    base.whereRaw("to_char(date, 'YYYY-MM') = ?", [month]);
  }
  const rows = await base.orderBy('date', 'asc');
  return rows.map(mapAttendance);
}
