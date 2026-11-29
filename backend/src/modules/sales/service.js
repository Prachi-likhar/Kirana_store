import { db } from '../../db/knex.js';
import { withTransaction, scoped } from '../../db/tx.js';
import { AppError, notFound } from '../../lib/errors.js';
import { multiplyQtyPaise } from '../../lib/money.js';
import { toMilliQty, fromMilliQty } from '../../lib/qty.js';
import { todayInTz } from '../../lib/dates.js';
import { writeAuditLog } from '../../lib/audit.js';
import * as productsRepo from '../products/repo.js';
import * as customersRepo from '../customers/repo.js';
import * as stockRepo from '../stock/repo.js';

function mapSale(row, lines = undefined) {
  return {
    id: row.id,
    shopId: row.shop_id,
    customerId: row.customer_id,
    saleDate: row.sale_date,
    paymentMode: row.payment_mode,
    totalPaise: Number(row.total_paise),
    cogsPaise: Number(row.cogs_paise),
    status: row.status,
    lines,
    createdAt: row.created_at,
  };
}

export async function list(ctx, { from, to, limit, offset }) {
  const base = scoped(db, 'sales', ctx);
  if (from) base.where('sale_date', '>=', from);
  if (to) base.where('sale_date', '<=', to);

  const [{ count }] = await base.clone().count('id as count');
  const rows = await base
    .clone()
    .orderBy('sale_date', 'desc')
    .orderBy('created_at', 'desc')
    .limit(limit)
    .offset(offset);

  return { items: rows.map((r) => mapSale(r)), total: Number(count) };
}

export async function getById(ctx, id) {
  const sale = await scoped(db, 'sales', ctx).where({ id }).first();
  if (!sale) throw notFound('Sale not found');

  const lines = await scoped(db, 'sale_lines', ctx).where({ sale_id: id });
  return mapSale(
    sale,
    lines.map((l) => ({
      id: l.id,
      productId: l.product_id,
      qty: String(l.qty),
      unitPricePaise: Number(l.unit_price_paise),
      unitCostPaise: Number(l.unit_cost_paise),
    })),
  );
}

export async function create(ctx, { customerId = null, paymentMode, saleDate, lines }) {
  if (paymentMode === 'credit' && !customerId) {
    throw new AppError('VALIDATION_FAILED', 'customerId is required for credit sales', 400);
  }
  if (!lines || lines.length === 0) {
    throw new AppError('VALIDATION_FAILED', 'Sale must have at least one line', 400);
  }

  return withTransaction(async (trx) => {
    if (customerId) {
      const customer = await customersRepo.findCustomerById(trx, ctx, customerId);
      if (!customer) throw notFound('Customer not found');
    }

    let totalPaise = 0;
    let cogsPaise = 0;
    const preparedLines = [];

    for (const line of lines) {
      const product = await productsRepo.findProductById(trx, ctx, line.productId);
      if (!product) throw notFound(`Product ${line.productId} not found`);

      const reqMilli = toMilliQty(line.qty);
      if (reqMilli <= 0) throw new AppError('VALIDATION_FAILED', 'Line qty must be positive', 400);

      const availableStr = await stockRepo.getStockBalance(trx, ctx, line.productId);
      const availableMilli = toMilliQty(availableStr);
      if (availableMilli < reqMilli) {
        throw new AppError('INSUFFICIENT_STOCK', 'Insufficient stock for product', 409, {
          productId: line.productId,
          available: availableStr,
          requested: fromMilliQty(reqMilli),
        });
      }

      const unitPricePaise = line.unitPricePaise ?? product.sellPricePaise;
      const unitCostPaise = product.costPricePaise;

      totalPaise += multiplyQtyPaise(line.qty, unitPricePaise);
      cogsPaise += multiplyQtyPaise(line.qty, unitCostPaise);

      preparedLines.push({
        productId: line.productId,
        qtyStr: fromMilliQty(reqMilli),
        negQtyStr: fromMilliQty(-reqMilli),
        unitPricePaise,
        unitCostPaise,
      });
    }

    const date = saleDate || todayInTz(ctx.tz);
    const [sale] = await trx('sales')
      .insert({
        shop_id: ctx.shopId,
        customer_id: customerId,
        sale_date: date,
        payment_mode: paymentMode,
        total_paise: totalPaise,
        cogs_paise: cogsPaise,
        status: 'active',
        created_by: ctx.userId,
      })
      .returning('*');

    for (const line of preparedLines) {
      await trx('sale_lines').insert({
        shop_id: ctx.shopId,
        sale_id: sale.id,
        product_id: line.productId,
        qty: line.qtyStr,
        unit_price_paise: line.unitPricePaise,
        unit_cost_paise: line.unitCostPaise,
      });

      await stockRepo.insertStockTx(trx, ctx, {
        productId: line.productId,
        type: 'out',
        qty: line.negQtyStr,
        unitCostPaise: line.unitCostPaise,
        refType: 'sale',
        refId: sale.id,
      });
    }

    if (paymentMode === 'credit') {
      await trx('customer_ledger').insert({
        shop_id: ctx.shopId,
        customer_id: customerId,
        entry_type: 'credit_sale',
        amount_paise: totalPaise,
        ref_type: 'sale',
        ref_id: sale.id,
        entry_date: date,
      });
    } else {
      await trx('payments').insert({
        shop_id: ctx.shopId,
        direction: 'in',
        party_type: 'customer',
        party_id: customerId,
        mode: paymentMode,
        amount_paise: totalPaise,
        paid_on: date,
        ref_type: 'sale',
        ref_id: sale.id,
        created_by: ctx.userId,
      });
    }

    await writeAuditLog(trx, ctx, {
      action: 'create',
      entityType: 'sale',
      entityId: sale.id,
      after: { id: sale.id, paymentMode, totalPaise, cogsPaise },
    });

    return mapSale(sale);
  });
}

export async function reverse(ctx, saleId) {
  return withTransaction(async (trx) => {
    const sale = await scoped(trx, 'sales', ctx).where({ id: saleId }).first();
    if (!sale) throw notFound('Sale not found');
    if (sale.status === 'reversed') {
      throw new AppError('CONFLICT', 'Sale is already reversed', 409);
    }

    const [updated] = await scoped(trx, 'sales', ctx)
      .where({ id: saleId })
      .update({ status: 'reversed', updated_at: trx.fn.now() })
      .returning('*');

    const stockTxs = await scoped(trx, 'stock_transactions', ctx).where({
      ref_type: 'sale',
      ref_id: saleId,
    });

    for (const st of stockTxs) {
      const reversedMilli = -toMilliQty(st.qty);
      await stockRepo.insertStockTx(trx, ctx, {
        productId: st.product_id,
        type: 'reversal',
        qty: fromMilliQty(reversedMilli),
        unitCostPaise: Number(st.unit_cost_paise),
        refType: 'sale_reversal',
        refId: saleId,
        reversesId: st.id,
      });
    }

    const date = todayInTz(ctx.tz);
    if (sale.payment_mode === 'credit') {
      await trx('customer_ledger').insert({
        shop_id: ctx.shopId,
        customer_id: sale.customer_id,
        entry_type: 'reversal',
        amount_paise: -Number(sale.total_paise),
        ref_type: 'sale_reversal',
        ref_id: saleId,
        entry_date: date,
      });
    } else {
      await trx('payments').insert({
        shop_id: ctx.shopId,
        direction: 'out',
        party_type: 'customer',
        party_id: sale.customer_id,
        mode: sale.payment_mode,
        amount_paise: Number(sale.total_paise),
        paid_on: date,
        ref_type: 'sale_reversal',
        ref_id: saleId,
        created_by: ctx.userId,
      });
    }

    await writeAuditLog(trx, ctx, {
      action: 'reverse',
      entityType: 'sale',
      entityId: saleId,
      before: { status: sale.status },
      after: { status: updated.status },
    });

    return mapSale(updated);
  });
}
