import { scoped } from '../../db/tx.js';

function mapSupplier(row) {
  if (!row) return null;
  return {
    id: row.id,
    shopId: row.shop_id,
    name: row.name,
    phone: row.phone,
    gstin: row.gstin,
    payablePaise: row.payable_paise !== undefined ? Number(row.payable_paise) : undefined,
    isActive: row.is_active,
    createdAt: row.created_at,
  };
}

export async function listSuppliers(trx, ctx, { limit, offset }) {
  const base = scoped(trx, 'suppliers', ctx).where('suppliers.is_active', true);
  const [{ count }] = await base.clone().count('suppliers.id as count');

  const rows = await base
    .clone()
    .leftJoin(
      trx('supplier_ledger')
        .where({ shop_id: ctx.shopId })
        .groupBy('supplier_id')
        .select('supplier_id', trx.raw('COALESCE(SUM(amount_paise), 0) as payable_paise'))
        .as('sl'),
      'sl.supplier_id',
      'suppliers.id',
    )
    .select('suppliers.*', trx.raw('COALESCE(sl.payable_paise, 0) as payable_paise'))
    .orderBy('suppliers.name', 'asc')
    .limit(limit)
    .offset(offset);

  return { items: rows.map(mapSupplier), total: Number(count) };
}

export async function findSupplierById(trx, ctx, id) {
  const row = await scoped(trx, 'suppliers', ctx)
    .where({ 'suppliers.id': id })
    .leftJoin(
      trx('supplier_ledger')
        .where({ shop_id: ctx.shopId, supplier_id: id })
        .groupBy('supplier_id')
        .select('supplier_id', trx.raw('COALESCE(SUM(amount_paise), 0) as payable_paise'))
        .as('sl'),
      'sl.supplier_id',
      'suppliers.id',
    )
    .select('suppliers.*', trx.raw('COALESCE(sl.payable_paise, 0) as payable_paise'))
    .first();
  return mapSupplier(row);
}

export async function createSupplier(trx, ctx, data) {
  const [row] = await trx('suppliers')
    .insert({
      shop_id: ctx.shopId,
      name: data.name,
      name_normalized: data.nameNormalized,
      phone: data.phone || null,
      gstin: data.gstin || null,
    })
    .returning('*');
  return mapSupplier(row);
}

export async function getSupplierLedger(trx, ctx, supplierId, { from, to, limit, offset }) {
  const base = scoped(trx, 'supplier_ledger', ctx).where({ supplier_id: supplierId });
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
      supplierId: r.supplier_id,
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
