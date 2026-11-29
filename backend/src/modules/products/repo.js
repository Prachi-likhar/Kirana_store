import { scoped } from '../../db/tx.js';

function mapProduct(row) {
  if (!row) return null;
  return {
    id: row.id,
    shopId: row.shop_id,
    name: row.name,
    unit: row.unit,
    sku: row.sku,
    barcode: row.barcode,
    mrpPaise: Number(row.mrp_paise),
    sellPricePaise: Number(row.sell_price_paise),
    costPricePaise: Number(row.cost_price_paise),
    reorderLevel: String(row.reorder_level),
    expiryTracking: row.expiry_tracking,
    attributes: row.attributes || {},
    isActive: row.is_active,
    stockQty: row.stock_qty !== undefined ? String(row.stock_qty) : undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function listProducts(trx, ctx, { limit, offset, activeOnly = true }) {
  const base = scoped(trx, 'products', ctx);
  if (activeOnly) base.where('products.is_active', true);

  const [{ count }] = await base.clone().count('products.id as count');
  const rows = await base
    .clone()
    .leftJoin(
      trx('stock_transactions')
        .where({ shop_id: ctx.shopId })
        .groupBy('product_id')
        .select('product_id', trx.raw('COALESCE(SUM(qty), 0) as stock_qty'))
        .as('st'),
      'st.product_id',
      'products.id',
    )
    .select('products.*', trx.raw('COALESCE(st.stock_qty, 0) as stock_qty'))
    .orderBy('products.name', 'asc')
    .limit(limit)
    .offset(offset);

  return { items: rows.map(mapProduct), total: Number(count) };
}

export async function findProductById(trx, ctx, id) {
  const row = await scoped(trx, 'products', ctx)
    .where({ 'products.id': id })
    .leftJoin(
      trx('stock_transactions')
        .where({ shop_id: ctx.shopId, product_id: id })
        .groupBy('product_id')
        .select('product_id', trx.raw('COALESCE(SUM(qty), 0) as stock_qty'))
        .as('st'),
      'st.product_id',
      'products.id',
    )
    .select('products.*', trx.raw('COALESCE(st.stock_qty, 0) as stock_qty'))
    .first();
  return mapProduct(row);
}

export async function createProduct(trx, ctx, data) {
  const [row] = await trx('products')
    .insert({
      shop_id: ctx.shopId,
      name: data.name,
      name_normalized: data.nameNormalized,
      unit: data.unit || 'pcs',
      sku: data.sku || null,
      barcode: data.barcode || null,
      mrp_paise: data.mrpPaise ?? 0,
      sell_price_paise: data.sellPricePaise ?? 0,
      cost_price_paise: data.costPricePaise ?? 0,
      reorder_level: data.reorderLevel ?? 0,
      expiry_tracking: data.expiryTracking ?? false,
      attributes: data.attributes || {},
    })
    .returning('*');
  return mapProduct(row);
}

export async function updateProduct(trx, ctx, id, patch) {
  const [row] = await scoped(trx, 'products', ctx)
    .where({ id })
    .update({
      ...patch,
      updated_at: trx.fn.now(),
    })
    .returning('*');
  return mapProduct(row);
}

export async function addAlias(trx, ctx, productId, alias, aliasNormalized) {
  const [row] = await trx('product_aliases')
    .insert({
      shop_id: ctx.shopId,
      product_id: productId,
      alias,
      alias_normalized: aliasNormalized,
    })
    .onConflict(['shop_id', 'alias_normalized'])
    .merge({ product_id: productId, alias })
    .returning('*');
  return {
    id: row.id,
    productId: row.product_id,
    alias: row.alias,
  };
}

export async function searchProducts(trx, ctx, normalizedQuery, limit = 5) {
  const rows = await scoped(trx, 'products', ctx)
    .where('products.is_active', true)
    .leftJoin('product_aliases as pa', function () {
      this.on('pa.product_id', '=', 'products.id').andOn('pa.shop_id', '=', 'products.shop_id');
    })
    .select(
      'products.*',
      trx.raw(
        'GREATEST(similarity(products.name_normalized, ?), COALESCE(MAX(similarity(pa.alias_normalized, ?)), 0)) as score',
        [normalizedQuery, normalizedQuery],
      ),
    )
    .groupBy('products.id')
    .havingRaw(
      'products.name_normalized % ? OR BOOL_OR(pa.alias_normalized = ? OR pa.alias_normalized % ?)',
      [normalizedQuery, normalizedQuery, normalizedQuery],
    )
    .orderBy('score', 'desc')
    .limit(limit);

  return rows.map((r) => ({ ...mapProduct(r), score: Number(r.score) }));
}
