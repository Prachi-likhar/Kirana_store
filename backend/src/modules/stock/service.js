import { db } from '../../db/knex.js';
import { withTransaction } from '../../db/tx.js';
import { AppError, notFound } from '../../lib/errors.js';
import { toMilliQty, fromMilliQty } from '../../lib/qty.js';
import { writeAuditLog } from '../../lib/audit.js';
import * as productsRepo from '../products/repo.js';
import * as repo from './repo.js';

export async function stockIn(ctx, { productId, qty, unitCostPaise, batchExpiry, note }) {
  const qtyMilli = toMilliQty(qty);
  if (qtyMilli <= 0) {
    throw new AppError('VALIDATION_FAILED', 'Quantity must be positive for stock in', 400);
  }

  return withTransaction(async (trx) => {
    const product = await productsRepo.findProductById(trx, ctx, productId);
    if (!product) throw notFound('Product not found');

    const currentQtyMilli = toMilliQty(await repo.getStockBalance(trx, ctx, productId));
    const costPaise = unitCostPaise ?? product.costPricePaise;

    // Maintain weighted-average cost on stock in
    const newTotalMilli = currentQtyMilli + qtyMilli;
    if (newTotalMilli > 0) {
      const currentVal = BigInt(Math.max(0, currentQtyMilli)) * BigInt(product.costPricePaise);
      const addedVal = BigInt(qtyMilli) * BigInt(costPaise);
      const weightedAvg = Number((currentVal + addedVal) / BigInt(newTotalMilli));
      await productsRepo.updateProduct(trx, ctx, productId, { cost_price_paise: weightedAvg });
    }

    const tx = await repo.insertStockTx(trx, ctx, {
      productId,
      type: 'in',
      qty: fromMilliQty(qtyMilli),
      unitCostPaise: costPaise,
      refType: 'manual_in',
      batchExpiry: batchExpiry || null,
    });

    await writeAuditLog(trx, ctx, {
      action: 'stock_in',
      entityType: 'stock_transaction',
      entityId: tx.id,
      after: { ...tx, note },
    });

    return tx;
  });
}

export async function adjust(ctx, { productId, qtyDelta, note }) {
  const deltaMilli = toMilliQty(qtyDelta);
  if (deltaMilli === 0) {
    throw new AppError('VALIDATION_FAILED', 'Adjustment delta cannot be zero', 400);
  }

  return withTransaction(async (trx) => {
    const product = await productsRepo.findProductById(trx, ctx, productId);
    if (!product) throw notFound('Product not found');

    const availableStr = await repo.getStockBalance(trx, ctx, productId);
    const availableMilli = toMilliQty(availableStr);
    if (availableMilli + deltaMilli < 0) {
      throw new AppError('INSUFFICIENT_STOCK', 'Stock cannot go below zero', 409, {
        productId,
        available: availableStr,
        requested: String(Math.abs(deltaMilli / 1000)),
      });
    }

    const tx = await repo.insertStockTx(trx, ctx, {
      productId,
      type: 'adjust',
      qty: fromMilliQty(deltaMilli),
      unitCostPaise: product.costPricePaise,
      refType: 'manual_adjust',
    });

    await writeAuditLog(trx, ctx, {
      action: 'stock_adjust',
      entityType: 'stock_transaction',
      entityId: tx.id,
      after: { ...tx, note },
    });

    return tx;
  });
}

export async function listTransactions(ctx, filters) {
  return repo.listTransactions(db, ctx, filters);
}

export async function listLow(ctx) {
  return repo.listLowStock(db, ctx);
}
