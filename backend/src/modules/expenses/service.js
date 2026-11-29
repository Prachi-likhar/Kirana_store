import { db } from '../../db/knex.js';
import { withTransaction, scoped } from '../../db/tx.js';
import { todayInTz } from '../../lib/dates.js';
import { writeAuditLog } from '../../lib/audit.js';

function mapExpense(row) {
  return {
    id: row.id,
    shopId: row.shop_id,
    category: row.category,
    amountPaise: Number(row.amount_paise),
    expenseDate: row.expense_date,
    paidMode: row.paid_mode,
    note: row.note,
    status: row.status,
    createdAt: row.created_at,
  };
}

export async function list(ctx, { from, to, limit, offset }) {
  const base = scoped(db, 'expenses', ctx).where('status', 'active');
  if (from) base.where('expense_date', '>=', from);
  if (to) base.where('expense_date', '<=', to);

  const [{ count }] = await base.clone().count('id as count');
  const rows = await base
    .clone()
    .orderBy('expense_date', 'desc')
    .orderBy('created_at', 'desc')
    .limit(limit)
    .offset(offset);

  return { items: rows.map(mapExpense), total: Number(count) };
}

export async function create(ctx, { category, amountPaise, expenseDate, paidMode = 'cash', note }) {
  return withTransaction(async (trx) => {
    const date = expenseDate || todayInTz(ctx.tz);
    const [expense] = await trx('expenses')
      .insert({
        shop_id: ctx.shopId,
        category,
        amount_paise: amountPaise,
        expense_date: date,
        paid_mode: paidMode,
        note: note || null,
        created_by: ctx.userId,
      })
      .returning('*');

    await trx('payments').insert({
      shop_id: ctx.shopId,
      direction: 'out',
      party_type: 'expense',
      party_id: expense.id,
      mode: paidMode,
      amount_paise: amountPaise,
      paid_on: date,
      ref_type: 'expense',
      ref_id: expense.id,
      note: note || category,
      created_by: ctx.userId,
    });

    await writeAuditLog(trx, ctx, {
      action: 'create',
      entityType: 'expense',
      entityId: expense.id,
      after: expense,
    });

    return mapExpense(expense);
  });
}
