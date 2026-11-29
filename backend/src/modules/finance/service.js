import { db } from '../../db/knex.js';
import { scoped } from '../../db/tx.js';
import { todayInTz } from '../../lib/dates.js';
import { computePnlMetrics } from './calculator.js';

function defaultRange(ctx, from, to) {
  const today = todayInTz(ctx.tz);
  return {
    from: from || `${today.slice(0, 7)}-01`,
    to: to || today,
  };
}

export async function getPnl(ctx, { from, to }) {
  const range = defaultRange(ctx, from, to);

  const salesRow = await scoped(db, 'sales', ctx)
    .where('status', 'active')
    .whereBetween('sale_date', [range.from, range.to])
    .select(
      db.raw('COALESCE(SUM(total_paise), 0) as revenue'),
      db.raw('COALESCE(SUM(cogs_paise), 0) as cogs'),
    )
    .first();

  const expRow = await scoped(db, 'expenses', ctx)
    .where('status', 'active')
    .whereBetween('expense_date', [range.from, range.to])
    .select(db.raw('COALESCE(SUM(amount_paise), 0) as total'))
    .first();

  const salRow = await scoped(db, 'salary_payments', ctx)
    .whereBetween('paid_on', [range.from, range.to])
    .select(db.raw('COALESCE(SUM(net_paise), 0) as total'))
    .first();

  const payInRow = await scoped(db, 'payments', ctx)
    .where({ direction: 'in' })
    .whereBetween('paid_on', [range.from, range.to])
    .select(db.raw('COALESCE(SUM(amount_paise), 0) as total'))
    .first();

  const payOutRow = await scoped(db, 'payments', ctx)
    .where({ direction: 'out' })
    .whereBetween('paid_on', [range.from, range.to])
    .select(db.raw('COALESCE(SUM(amount_paise), 0) as total'))
    .first();

  const metrics = computePnlMetrics({
    salesTotalPaise: Number(salesRow?.revenue || 0),
    cogsPaise: Number(salesRow?.cogs || 0),
    expensesPaise: Number(expRow?.total || 0),
    salariesPaise: Number(salRow?.total || 0),
    cashInPaise: Number(payInRow?.total || 0),
    cashOutPaise: Number(payOutRow?.total || 0),
  });

  return { period: range, ...metrics };
}

export async function getReceivables(ctx) {
  const rows = await scoped(db, 'customers', ctx)
    .where('customers.is_active', true)
    .leftJoin('customer_ledger as cl', function () {
      this.on('cl.customer_id', '=', 'customers.id').andOn('cl.shop_id', '=', 'customers.shop_id');
    })
    .groupBy('customers.id')
    .havingRaw('COALESCE(SUM(cl.amount_paise), 0) > 0')
    .select(
      'customers.id',
      'customers.name',
      'customers.phone',
      db.raw('SUM(cl.amount_paise) as balance_paise'),
    )
    .orderBy('balance_paise', 'desc');

  const items = rows.map((r) => ({
    customerId: r.id,
    name: r.name,
    phone: r.phone,
    balancePaise: Number(r.balance_paise),
    kind: 'actual',
  }));

  const totalPaise = items.reduce((s, i) => s + i.balancePaise, 0);
  return { totalPaise, kind: 'actual', items };
}

export async function getPayables(ctx) {
  const rows = await scoped(db, 'suppliers', ctx)
    .where('suppliers.is_active', true)
    .leftJoin('supplier_ledger as sl', function () {
      this.on('sl.supplier_id', '=', 'suppliers.id').andOn('sl.shop_id', '=', 'suppliers.shop_id');
    })
    .groupBy('suppliers.id')
    .havingRaw('COALESCE(SUM(sl.amount_paise), 0) > 0')
    .select(
      'suppliers.id',
      'suppliers.name',
      'suppliers.phone',
      db.raw('SUM(sl.amount_paise) as balance_paise'),
    )
    .orderBy('balance_paise', 'desc');

  const items = rows.map((r) => ({
    supplierId: r.id,
    name: r.name,
    phone: r.phone,
    balancePaise: Number(r.balance_paise),
    kind: 'actual',
  }));

  const totalPaise = items.reduce((s, i) => s + i.balancePaise, 0);
  return { totalPaise, kind: 'actual', items };
}

export async function getCashflow(ctx, { from, to }) {
  const range = defaultRange(ctx, from, to);
  const rows = await scoped(db, 'payments', ctx)
    .whereBetween('paid_on', [range.from, range.to])
    .groupBy('paid_on', 'direction')
    .select('paid_on', 'direction', db.raw('SUM(amount_paise) as total'))
    .orderBy('paid_on', 'asc');

  return {
    period: range,
    kind: 'actual',
    entries: rows.map((r) => ({
      date: r.paid_on,
      direction: r.direction,
      amountPaise: Number(r.total),
      kind: 'actual',
    })),
  };
}

export async function getSummary(ctx, range) {
  const [pnl, receivables, payables] = await Promise.all([
    getPnl(ctx, range),
    getReceivables(ctx),
    getPayables(ctx),
  ]);
  return {
    ...pnl,
    receivablesTotal: { amountPaise: receivables.totalPaise, kind: 'actual' },
    payablesTotal: { amountPaise: payables.totalPaise, kind: 'actual' },
  };
}
