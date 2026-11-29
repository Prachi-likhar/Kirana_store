import { db } from '../../db/knex.js';
import { withTransaction } from '../../db/tx.js';
import { notFound } from '../../lib/errors.js';
import { normalizeText } from '../../lib/text.js';
import { writeAuditLog } from '../../lib/audit.js';
import * as repo from './repo.js';

export async function list(ctx, pagination) {
  return repo.listCustomers(db, ctx, pagination);
}

export async function getById(ctx, id) {
  const customer = await repo.findCustomerById(db, ctx, id);
  if (!customer) throw notFound('Customer not found');
  return customer;
}

export async function create(ctx, input) {
  const nameNormalized = normalizeText(input.name);
  return withTransaction(async (trx) => {
    const customer = await repo.createCustomer(trx, ctx, { ...input, nameNormalized });
    await writeAuditLog(trx, ctx, {
      action: 'create',
      entityType: 'customer',
      entityId: customer.id,
      after: customer,
    });
    return customer;
  });
}

export async function update(ctx, id, input) {
  return withTransaction(async (trx) => {
    const existing = await repo.findCustomerById(trx, ctx, id);
    if (!existing) throw notFound('Customer not found');

    const patch = {};
    if (input.name !== undefined) {
      patch.name = input.name;
      patch.name_normalized = normalizeText(input.name);
    }
    if (input.phone !== undefined) patch.phone = input.phone;
    if (input.creditLimitPaise !== undefined) patch.credit_limit_paise = input.creditLimitPaise;
    if (input.isActive !== undefined) patch.is_active = input.isActive;

    const updated = await repo.updateCustomer(trx, ctx, id, patch);
    await writeAuditLog(trx, ctx, {
      action: 'update',
      entityType: 'customer',
      entityId: id,
      before: existing,
      after: updated,
    });
    return updated;
  });
}

export async function getLedger(ctx, customerId, filters) {
  const customer = await repo.findCustomerById(db, ctx, customerId);
  if (!customer) throw notFound('Customer not found');
  return repo.getCustomerLedger(db, ctx, customerId, filters);
}
