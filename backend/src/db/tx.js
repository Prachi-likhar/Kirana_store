import { db } from './knex.js';
import { AppError } from '../lib/errors.js';

/**
 * Execute callback inside a single database transaction.
 * Commits on resolve, rolls back on throw.
 */
export async function withTransaction(fn) {
  return db.transaction(async (trx) => fn(trx));
}

/**
 * Tenant-isolation query builder helper.
 * Every repository query MUST use scoped(trx, table, ctx) to guarantee
 * shop_id = ctx.shopId is always enforced.
 */
export function scoped(trx, table, ctx) {
  if (!ctx || !ctx.shopId) {
    throw new AppError('TENANT_CONTEXT_MISSING', 'Missing shop tenant context', 500);
  }
  return trx(table).where({ [`${table}.shop_id`]: ctx.shopId });
}
