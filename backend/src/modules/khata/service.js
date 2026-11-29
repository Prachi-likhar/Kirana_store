import { db } from '../../db/knex.js';
import { withTransaction, scoped } from '../../db/tx.js';
import { AppError, notFound } from '../../lib/errors.js';
import { todayInTz } from '../../lib/dates.js';
import { writeAuditLog } from '../../lib/audit.js';
import * as customersRepo from '../customers/repo.js';

/**
 * Record standalone credit given to a customer (udhar).
 * Increases customer receivable; NOT cash movement.
 */
export async function recordCredit(ctx, { customerId, amountPaise, entryDate, note }) {
  if (!Number.isSafeInteger(amountPaise) || amountPaise <= 0) {
    throw new AppError('VALIDATION_FAILED', 'amountPaise must be a positive integer', 400);
  }

  return withTransaction(async (trx) => {
    const customer = await customersRepo.findCustomerById(trx, ctx, customerId);
    if (!customer) throw notFound('Customer not found');

    const date = entryDate || todayInTz(ctx.tz);
    const [entry] = await trx('customer_ledger')
      .insert({
        shop_id: ctx.shopId,
        customer_id: customerId,
        entry_type: 'credit_sale',
        amount_paise: amountPaise,
        ref_type: 'khata_credit',
        entry_date: date,
        note: note || null,
      })
      .returning('*');

    await writeAuditLog(trx, ctx, {
      action: 'khata_credit',
      entityType: 'customer_ledger',
      entityId: entry.id,
      after: entry,
    });

    return {
      id: entry.id,
      customerId: entry.customer_id,
      entryType: entry.entry_type,
      amountPaise: Number(entry.amount_paise),
      entryDate: entry.entry_date,
      note: entry.note,
    };
  });
}

/**
 * Record customer repayment (khata_payment).
 * Cash in (payments direction='in'), reduces customer receivable only (NOT revenue).
 */
export async function recordPayment(ctx, { customerId, amountPaise, mode = 'cash', paidOn, note }) {
  if (!Number.isSafeInteger(amountPaise) || amountPaise <= 0) {
    throw new AppError('VALIDATION_FAILED', 'amountPaise must be a positive integer', 400);
  }

  return withTransaction(async (trx) => {
    const customer = await customersRepo.findCustomerById(trx, ctx, customerId);
    if (!customer) throw notFound('Customer not found');

    const date = paidOn || todayInTz(ctx.tz);

    const [payment] = await trx('payments')
      .insert({
        shop_id: ctx.shopId,
        direction: 'in',
        party_type: 'customer',
        party_id: customerId,
        mode,
        amount_paise: amountPaise,
        paid_on: date,
        ref_type: 'khata_payment',
        note: note || null,
        created_by: ctx.userId,
      })
      .returning('*');

    const [ledgerEntry] = await trx('customer_ledger')
      .insert({
        shop_id: ctx.shopId,
        customer_id: customerId,
        entry_type: 'payment',
        amount_paise: -amountPaise,
        ref_type: 'payment',
        ref_id: payment.id,
        entry_date: date,
        note: note || null,
      })
      .returning('*');

    await writeAuditLog(trx, ctx, {
      action: 'khata_payment',
      entityType: 'payment',
      entityId: payment.id,
      after: { paymentId: payment.id, ledgerId: ledgerEntry.id, amountPaise, mode },
    });

    return {
      paymentId: payment.id,
      ledgerId: ledgerEntry.id,
      customerId,
      amountPaise,
      mode,
      paidOn: payment.paid_on,
    };
  });
}

export async function listOverdue(ctx) {
  const rows = await scoped(db, 'customers', ctx)
    .where('customers.is_active', true)
    .join('customer_ledger as cl', function () {
      this.on('cl.customer_id', '=', 'customers.id').andOn('cl.shop_id', '=', 'customers.shop_id');
    })
    .groupBy('customers.id')
    .havingRaw('COALESCE(SUM(cl.amount_paise), 0) > 0')
    .select(
      'customers.id',
      'customers.name',
      'customers.phone',
      'customers.credit_limit_paise',
      db.raw('SUM(cl.amount_paise) as balance_paise'),
      db.raw('MAX(cl.entry_date) as last_entry_date'),
    )
    .orderBy('balance_paise', 'desc');

  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    phone: r.phone,
    creditLimitPaise: Number(r.credit_limit_paise),
    balancePaise: Number(r.balance_paise),
    lastEntryDate: r.last_entry_date,
  }));
}
