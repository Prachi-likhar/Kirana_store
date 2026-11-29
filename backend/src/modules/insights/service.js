import { db } from '../../db/knex.js';
import { scoped } from '../../db/tx.js';
import { AppError } from '../../lib/errors.js';

const MIN_FORECAST_HISTORY_DAYS = 30;

export async function getReorderSuggestions(ctx) {
  const rows = await scoped(db, 'products', ctx)
    .where('products.is_active', true)
    .leftJoin(
      db('stock_transactions')
        .where({ shop_id: ctx.shopId })
        .groupBy('product_id')
        .select('product_id', db.raw('COALESCE(SUM(qty), 0) as stock_qty'))
        .as('st'),
      'st.product_id',
      'products.id',
    )
    .leftJoin(
      db('sale_lines')
        .join('sales', 'sales.id', 'sale_lines.sale_id')
        .where('sale_lines.shop_id', ctx.shopId)
        .where('sales.status', 'active')
        .whereRaw("sales.sale_date >= CURRENT_DATE - INTERVAL '30 days'")
        .groupBy('sale_lines.product_id')
        .select('sale_lines.product_id', db.raw('COALESCE(SUM(sale_lines.qty), 0) as sold_30d'))
        .as('sl'),
      'sl.product_id',
      'products.id',
    )
    .whereRaw('COALESCE(st.stock_qty, 0) <= products.reorder_level')
    .select(
      'products.id',
      'products.name',
      'products.unit',
      'products.reorder_level',
      db.raw('COALESCE(st.stock_qty, 0) as stock_qty'),
      db.raw('COALESCE(sl.sold_30d, 0) as sold_30d'),
    );

  return rows.map((r) => {
    const dailyVelocity = Number(r.sold_30d) / 30;
    const suggestedOrder = Math.max(0, Math.ceil(dailyVelocity * 14 - Number(r.stock_qty)));
    return {
      productId: r.id,
      name: r.name,
      unit: r.unit,
      stockQty: String(r.stock_qty),
      reorderLevel: String(r.reorder_level),
      suggestedOrderQty: String(suggestedOrder),
      kind: 'estimate',
    };
  });
}

export async function getMovers(ctx) {
  const rows = await scoped(db, 'sale_lines', ctx)
    .join('sales', 'sales.id', 'sale_lines.sale_id')
    .join('products', 'products.id', 'sale_lines.product_id')
    .where('sales.status', 'active')
    .whereRaw("sales.sale_date >= CURRENT_DATE - INTERVAL '30 days'")
    .groupBy('products.id', 'products.name', 'products.unit')
    .select(
      'products.id as product_id',
      'products.name',
      'products.unit',
      db.raw('SUM(sale_lines.qty) as total_qty'),
      db.raw('SUM(sale_lines.qty * sale_lines.unit_price_paise) as revenue_paise'),
    )
    .orderBy('total_qty', 'desc')
    .limit(10);

  return rows.map((r) => ({
    productId: r.product_id,
    name: r.name,
    unit: r.unit,
    totalQtySold: String(r.total_qty),
    revenuePaise: Math.round(Number(r.revenue_paise)),
    kind: 'actual',
  }));
}

export async function getForecast(ctx) {
  const spanRow = await scoped(db, 'sales', ctx)
    .where('status', 'active')
    .select(
      db.raw('MIN(sale_date) as min_date'),
      db.raw('MAX(sale_date) as max_date'),
      db.raw('COUNT(DISTINCT sale_date) as active_days'),
    )
    .first();

  const minDate = spanRow?.min_date ? new Date(spanRow.min_date) : null;
  const maxDate = spanRow?.max_date ? new Date(spanRow.max_date) : null;
  const spanDays =
    minDate && maxDate ? Math.floor((maxDate - minDate) / (1000 * 60 * 60 * 24)) + 1 : 0;

  if (spanDays < MIN_FORECAST_HISTORY_DAYS) {
    throw new AppError(
      'INSUFFICIENT_DATA',
      `At least ${MIN_FORECAST_HISTORY_DAYS} days of sales history are required for forecasting`,
      422,
      { availableDays: spanDays, requiredDays: MIN_FORECAST_HISTORY_DAYS },
    );
  }

  const avgRow = await scoped(db, 'sales', ctx)
    .where('status', 'active')
    .whereRaw("sale_date >= CURRENT_DATE - INTERVAL '30 days'")
    .select(db.raw('COALESCE(SUM(total_paise), 0) as total_30d'))
    .first();

  const dailyAvgPaise = Math.round(Number(avgRow?.total_30d || 0) / 30);
  return {
    projectedNext30DaysPaise: dailyAvgPaise * 30,
    dailyAveragePaise: dailyAvgPaise,
    basedOnDays: spanDays,
    kind: 'estimate',
  };
}
