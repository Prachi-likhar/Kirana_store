import { db } from '../../db/knex.js';
import { withTransaction, scoped } from '../../db/tx.js';
import { AppError, notFound } from '../../lib/errors.js';
import { multiplyQtyPaise } from '../../lib/money.js';
import { toMilliQty, fromMilliQty } from '../../lib/qty.js';
import { todayInTz } from '../../lib/dates.js';
import { writeAuditLog } from '../../lib/audit.js';
import * as productsRepo from '../products/repo.js';
import * as suppliersRepo from '../suppliers/repo.js';
import * as stockRepo from '../stock/repo.js';

function mapPurchase(row, lines = undefined) {
  return {
    id: row.id,
    shopId: row.shop_id,
    supplierId: row.supplier_id,
    purchaseDate: row.purchase_date,
    totalPaise: Number(row.total_paise),
    paidPaise: Number(row.paid_paise),
    status: row.status,
    lines,
    createdAt: row.created_at,
  };
}

export async function list(ctx, { from, to, limit, offset }) {
  const base = scoped(db, 'purchases', ctx);
  if (from) base.where('purchase_date', '>=', from);
  if (to) base.where('purchase_date', '<=', to);

  const [{ count }] = await base.clone().count('id as count');
  const rows = await base
    .clone()
    .orderBy('purchase_date', 'desc')
    .orderBy('created_at', 'desc')
    .limit(limit)
    .offset(offset);

  return { items: rows.map((r) => mapPurchase(r)), total: Number(count) };
}

export async function getById(ctx, id) {
  const purchase = await scoped(db, 'purchases', ctx).where({ id }).first();
  if (!purchase) throw notFound('Purchase not found');

  const lines = await scoped(db, 'purchase_lines', ctx).where({ purchase_id: id });
  return mapPurchase(
    purchase,
    lines.map((l) => ({
      id: l.id,
      productId: l.product_id,
      qty: String(l.qty),
      unitCostPaise: Number(l.unit_cost_paise),
      batchExpiry: l.batch_expiry,
    })),
  );
}

export async function create(ctx, { supplierId, purchaseDate, paidPaise = 0, paymentMode = 'cash', lines }) {
  if (!lines || lines.length === 0) {
    throw new AppError('VALIDATION_FAILED', 'Purchase must have at least one line', 400);
  }

  return withTransaction(async (trx) => {
    const supplier = await suppliersRepo.findSupplierById(trx, ctx, supplierId);
    if (!supplier) throw notFound('Supplier not found');

    let totalPaise = 0;
    const preparedLines = [];

    for (const line of lines) {
      const product = await productsRepo.findProductById(trx, ctx, line.productId);
      if (!product) throw notFound(`Product ${line.productId} not found`);

      const qtyMilli = toMilliQty(line.qty);
      if (qtyMilli <= 0) throw new AppError('VALIDATION_FAILED', 'Line qty must be positive', 400);

      const lineTotal = multiplyQtyPaise(line.qty, line.unitCostPaise);
      totalPaise += lineTotal;
      preparedLines.push({ product, qtyMilli, qtyStr: fromMilliQty(qtyMilli), ...line });
    }

    if (paidPaise > totalPaise) {
      throw new AppError('VALIDATION_FAILED', 'paidPaise cannot exceed totalPaise', 400);
    }

    const date = purchaseDate || todayInTz(ctx.tz);
    const [purchase] = await trx('purchases')
      .insert({
        shop_id: ctx.shopId,
        supplier_id: supplierId,
        purchase_date: date,
        total_paise: totalPaise,
        paid_paise: paidPaise,
        created_by: ctx.userId,
      })
      .returning('*');

    for (const line of preparedLines) {
      await trx('purchase_lines').insert({
        shop_id: ctx.shopId,
        purchase_id: purchase.id,
        product_id: line.productId,
        qty: line.qtyStr,
        unit_cost_paise: line.unitCostPaise,
        batch_expiry: line.batchExpiry || null,
      });

      const currentQtyMilli = toMilliQty(await stockRepo.getStockBalance(trx, ctx, line.productId));
      const newTotalMilli = currentQtyMilli + line.qtyMilli;
      if (newTotalMilli > 0) {
        const curVal = BigInt(Math.max(0, currentQtyMilli)) * BigInt(line.product.costPricePaise);
        const addVal = BigInt(line.qtyMilli) * BigInt(line.unitCostPaise);
        const weightedAvg = Number((curVal + addVal) / BigInt(newTotalMilli));
        await productsRepo.updateProduct(trx, ctx, line.productId, { cost_price_paise: weightedAvg });
      }

      await stockRepo.insertStockTx(trx, ctx, {
        productId: line.productId,
        type: 'in',
        qty: line.qtyStr,
        unitCostPaise: line.unitCostPaise,
        refType: 'purchase',
        refId: purchase.id,
        batchExpiry: line.batchExpiry || null,
      });
    }

    await trx('supplier_ledger').insert({
      shop_id: ctx.shopId,
      supplier_id: supplierId,
      entry_type: 'purchase',
      amount_paise: totalPaise,
      ref_type: 'purchase',
      ref_id: purchase.id,
      entry_date: date,
    });

    if (paidPaise > 0) {
      const [payment] = await trx('payments')
        .insert({
          shop_id: ctx.shopId,
          direction: 'out',
          party_type: 'supplier',
          party_id: supplierId,
          mode: paymentMode,
          amount_paise: paidPaise,
          paid_on: date,
          ref_type: 'purchase',
          ref_id: purchase.id,
          created_by: ctx.userId,
        })
        .returning('*');

      await trx('supplier_ledger').insert({
        shop_id: ctx.shopId,
        supplier_id: supplierId,
        entry_type: 'payment',
        amount_paise: -paidPaise,
        ref_type: 'payment',
        ref_id: payment.id,
        entry_date: date,
      });
    }

    await writeAuditLog(trx, ctx, {
      action: 'create',
      entityType: 'purchase',
      entityId: purchase.id,
      after: { id: purchase.id, supplierId, totalPaise, paidPaise },
    });

    return mapPurchase(purchase);
  });
}
