import { scoped } from '../../db/tx.js';

function mapCustomer(row) {
  if (!row) return null;
  return {
    id: row.id,
    shopId: row.shop_id,
    name: row.name,
    phone: row.phone,
    phoneLast4: row.phone_last4,
    creditLimitPaise: Number(row.credit_limit_paise),
    balancePaise: row.balance_paise !== undefined ? Number(row.balance_paise) : undefined,
    isActive: row.is_active,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function listCustomers(trx, ctx, { limit, offset }) {
  const base = scoped(trx, 'customers', ctx).where('customers.is_active', true);
  const [{ count }] = await base.clone().count('customers.id as count');

  const rows = await base
    .clone()
    .leftJoin(
      trx('customer_ledger')
        .where({ shop_id: ctx.shopId })
        .groupBy('customer_id')
        .select('customer_id', trx.raw('COALESCE(SUM(amount_paise), 0) as balance_paise'))
        .as('cl'),
      'cl.customer_id',
      'customers.id',
    )
    .select('customers.*', trx.raw('COALESCE(cl.balance_paise, 0) as balance_paise'))
    .orderBy('customers.name', 'asc')
    .limit(limit)
    .offset(offset);

  return { items: rows.map(mapCustomer), total: Number(count) };
}

export async function findCustomerById(trx, ctx, id) {
  const row = await scoped(trx, 'customers', ctx)
    .where({ 'customers.id': id })
    .leftJoin(
      trx('customer_ledger')
        .where({ shop_id: ctx.shopId, customer_id: id })
        .groupBy('customer_id')
        .select('customer_id', trx.raw('COALESCE(SUM(amount_paise), 0) as balance_paise'))
        .as('cl'),
      'cl.customer_id',
      'customers.id',
    )
    .select('customers.*', trx.raw('COALESCE(cl.balance_paise, 0) as balance_paise'))
    .first();
  return mapCustomer(row);
}

export async function createCustomer(trx, ctx, data) {
  const [row] = await trx('customers')
    .insert({
      shop_id: ctx.shopId,
      name: data.name,
      name_normalized: data.nameNormalized,
      phone: data.phone || null,
      credit_limit_paise: data.creditLimitPaise ?? 0,
    })
    .returning('*');
  return mapCustomer(row);
}

export async function updateCustomer(trx, ctx, id, patch) {
  const [row] = await scoped(trx, 'customers', ctx)
    .where({ id })
    .update({ ...patch, updated_at: trx.fn.now() })
    .returning('*');
  return mapCustomer(row);
}

export async function getCustomerLedger(trx, ctx, customerId, { from, to, limit, offset }) {
  const base = scoped(trx, 'customer_ledger', ctx).where({ customer_id: customerId });
  if (from) base.where('entry_date', '>=', from);
  if (to) base.where('entry_date', '<=', to);

  const [{ count }] = await base.clone().count('id as count');
  const rows = await base
    .clone()
    .orderBy('entry_date', 'desc')
    .orderBy('created_at', 'desc')
    .limit(limit)
    .offset(offset);

  return {
    items: rows.map((r) => ({
      id: r.id,
      customerId: r.customer_id,
      entryType: r.entry_type,
      amountPaise: Number(r.amount_paise),
      refType: r.ref_type,
      refId: r.ref_id,
      entryDate: r.entry_date,
      note: r.note,
      createdAt: r.created_at,
    })),
    total: Number(count),
  };
}
