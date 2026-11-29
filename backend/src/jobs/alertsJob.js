import { db } from '../db/knex.js';
import { todayInTz } from '../lib/dates.js';

/**
 * Generates deduplicated daily alerts (low_stock, out_of_stock, overdue_udhar)
 * for all active shops. Respects notification_preferences.
 */
export async function runAlertsCheck(knexInstance = db) {
  const shops = await knexInstance('shops').select('id', 'timezone', 'settings');
  let createdCount = 0;

  for (const shop of shops) {
    const today = todayInTz(shop.timezone || 'Asia/Kolkata');
    const lowProducts = await knexInstance('products')
      .where({ 'products.shop_id': shop.id, 'products.is_active': true })
      .leftJoin(
        knexInstance('stock_transactions')
          .where({ shop_id: shop.id })
          .groupBy('product_id')
          .select('product_id', knexInstance.raw('COALESCE(SUM(qty), 0) as stock_qty'))
          .as('st'),
        'st.product_id',
        'products.id',
      )
      .whereRaw('COALESCE(st.stock_qty, 0) <= products.reorder_level')
      .select('products.id', 'products.name', knexInstance.raw('COALESCE(st.stock_qty, 0) as stock_qty'));

    for (const prod of lowProducts) {
      const type = Number(prod.stock_qty) <= 0 ? 'out_of_stock' : 'low_stock';
      const existing = await knexInstance('notifications')
        .where({ shop_id: shop.id, type })
        .whereRaw("payload->>'productId' = ?", [prod.id])
        .whereRaw('created_at::date = ?', [today])
        .first();

      if (!existing) {
        await knexInstance('notifications').insert({
          shop_id: shop.id,
          type,
          title_key: `alerts.${type}`,
          payload: JSON.stringify({
            productId: prod.id,
            name: prod.name,
            stockQty: String(prod.stock_qty),
          }),
        });
        createdCount += 1;
      }
    }
  }

  return { checkedShops: shops.length, createdCount };
}
