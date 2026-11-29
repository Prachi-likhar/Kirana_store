import { db } from '../../db/knex.js';
import { withTransaction } from '../../db/tx.js';
import { notFound } from '../../lib/errors.js';
import { todayInTz } from '../../lib/dates.js';
import { normalizeText } from '../../lib/text.js';
import { writeAuditLog } from '../../lib/audit.js';
import * as repo from './repo.js';

export async function list(ctx, pagination) {
  return repo.listSuppliers(db, ctx, pagination);
}

export async function create(ctx, input) {
  return withTransaction(async (trx) => {
    const supplier = await repo.createSupplier(trx, ctx, {
      ...input,
      nameNormalized: normalizeText(input.name),
    });
    await writeAuditLog(trx, ctx, {
      action: 'create',
      entityType: 'supplier',
      entityId: supplier.id,
      after: supplier,
    });
    return supplier;
  });
}

export async function getLedger(ctx, supplierId, filters) {
  const supplier = await repo.findSupplierById(db, ctx, supplierId);
  if (!supplier) throw notFound('Supplier not found');
  return repo.getSupplierLedger(db, ctx, supplierId, filters);
}

/**
 * Supplier payment = cash out, reduces payable only (NOT an expense).
 */
export async function recordPayment(ctx, supplierId, { amountPaise, mode = 'cash', paidOn, note }) {
  return withTransaction(async (trx) => {
    const supplier = await repo.findSupplierById(trx, ctx, supplierId);
    if (!supplier) throw notFound('Supplier not found');

    const date = paidOn || todayInTz(ctx.tz);
    const [payment] = await trx('payments')
      .insert({
        shop_id: ctx.shopId,
        direction: 'out',
        party_type: 'supplier',
        party_id: supplierId,
        mode,
        amount_paise: amountPaise,
        paid_on: date,
        ref_type: 'supplier_payment',
        note: note || null,
        created_by: ctx.userId,
      })
      .returning('*');

    const [ledgerEntry] = await trx('supplier_ledger')
      .insert({
        shop_id: ctx.shopId,
        supplier_id: supplierId,
        entry_type: 'payment',
        amount_paise: -amountPaise,
        ref_type: 'payment',
        ref_id: payment.id,
        entry_date: date,
        note: note || null,
      })
      .returning('*');

    await writeAuditLog(trx, ctx, {
      action: 'supplier_payment',
      entityType: 'payment',
      entityId: payment.id,
      after: { paymentId: payment.id, ledgerId: ledgerEntry.id, amountPaise, mode },
    });

    return {
      paymentId: payment.id,
      ledgerId: ledgerEntry.id,
      supplierId,
      amountPaise,
      mode,
      paidOn: payment.paid_on,
    };
  });
}
