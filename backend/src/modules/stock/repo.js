import { scoped } from '../../db/tx.js';

function mapStockTx(row) {
  return {
    id: row.id,
    shopId: row.shop_id,
    productId: row.product_id,
    type: row.type,
    qty: String(row.qty),
    unitCostPaise: Number(row.unit_cost_paise),
    refType: row.ref_type,
    refId: row.ref_id,
    batchExpiry: row.batch_expiry,
    reversesId: row.reverses_id,
    createdBy: row.created_by,
    createdAt: row.created_at,
  };
}

export async function getStockBalance(trx, ctx, productId) {
  const row = await scoped(trx, 'stock_transactions', ctx)
    .where({ product_id: productId })
    .sum('qty as total')
    .first();
  return row && row.total !== null ? String(row.total) : '0';
}

export async function insertStockTx(trx, ctx, data) {
  const [row] = await trx('stock_transactions')
    .insert({
      shop_id: ctx.shopId,
      product_id: data.productId,
      type: data.type,
      qty: data.qty,
      unit_cost_paise: data.unitCostPaise ?? 0,
      ref_type: data.refType || null,
      ref_id: data.refId || null,
      batch_expiry: data.batchExpiry || null,
      reverses_id: data.reversesId || null,
      created_by: ctx.userId || null,
    })
    .returning('*');
  return mapStockTx(row);
}

export async function listTransactions(trx, ctx, { productId, from, to, limit, offset }) {
  const base = scoped(trx, 'stock_transactions', ctx);
  if (productId) base.where('product_id', productId);
  if (from) base.where('created_at', '>=', from);
  if (to) base.where('created_at', '<=', `${to}T23:59:59.999Z`);

  const [{ count }] = await base.clone().count('id as count');
  const rows = await base
    .clone()
    .orderBy('created_at', 'desc')
    .limit(limit)
    .offset(offset);

  return { items: rows.map(mapStockTx), total: Number(count) };
}

export async function listLowStock(trx, ctx) {
  const rows = await scoped(trx, 'products', ctx)
    .where('products.is_active', true)
    .leftJoin(
      trx('stock_transactions')
        .where({ shop_id: ctx.shopId })
        .groupBy('product_id')
        .select('product_id', trx.raw('COALESCE(SUM(qty), 0) as stock_qty'))
        .as('st'),
      'st.product_id',
      'products.id',
    )
    .whereRaw('COALESCE(st.stock_qty, 0) <= products.reorder_level')
    .select(
      'products.id',
      'products.name',
      'products.unit',
      'products.reorder_level',
      trx.raw('COALESCE(st.stock_qty, 0) as stock_qty'),
    )
    .orderBy('products.name', 'asc');

  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    unit: r.unit,
    reorderLevel: String(r.reorder_level),
    stockQty: String(r.stock_qty),
  }));
}
