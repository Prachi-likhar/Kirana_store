import { db } from '../../db/knex.js';
import { withTransaction } from '../../db/tx.js';
import { notFound } from '../../lib/errors.js';
import { normalizeText } from '../../lib/text.js';
import { writeAuditLog } from '../../lib/audit.js';
import * as repo from './repo.js';

export async function list(ctx, pagination) {
  return repo.listProducts(db, ctx, pagination);
}

export async function getById(ctx, id) {
  const product = await repo.findProductById(db, ctx, id);
  if (!product) throw notFound('Product not found');
  return product;
}

export async function create(ctx, input) {
  const nameNormalized = normalizeText(input.name);
  return withTransaction(async (trx) => {
    const product = await repo.createProduct(trx, ctx, { ...input, nameNormalized });
    await writeAuditLog(trx, ctx, {
      action: 'create',
      entityType: 'product',
      entityId: product.id,
      after: product,
    });
    return product;
  });
}

export async function update(ctx, id, input) {
  return withTransaction(async (trx) => {
    const existing = await repo.findProductById(trx, ctx, id);
    if (!existing) throw notFound('Product not found');

    const patch = {};
    if (input.name !== undefined) {
      patch.name = input.name;
      patch.name_normalized = normalizeText(input.name);
    }
    if (input.unit !== undefined) patch.unit = input.unit;
    if (input.sku !== undefined) patch.sku = input.sku;
    if (input.barcode !== undefined) patch.barcode = input.barcode;
    if (input.mrpPaise !== undefined) patch.mrp_paise = input.mrpPaise;
    if (input.sellPricePaise !== undefined) patch.sell_price_paise = input.sellPricePaise;
    if (input.costPricePaise !== undefined) patch.cost_price_paise = input.costPricePaise;
    if (input.reorderLevel !== undefined) patch.reorder_level = input.reorderLevel;
    if (input.expiryTracking !== undefined) patch.expiry_tracking = input.expiryTracking;
    if (input.attributes !== undefined) patch.attributes = input.attributes;
    if (input.isActive !== undefined) patch.is_active = input.isActive;

    const updated = await repo.updateProduct(trx, ctx, id, patch);
    await writeAuditLog(trx, ctx, {
      action: 'update',
      entityType: 'product',
      entityId: id,
      before: existing,
      after: updated,
    });
    return updated;
  });
}

export async function softDelete(ctx, id) {
  return update(ctx, id, { isActive: false });
}

export async function addAlias(ctx, id, { alias }) {
  return withTransaction(async (trx) => {
    const existing = await repo.findProductById(trx, ctx, id);
    if (!existing) throw notFound('Product not found');
    const created = await repo.addAlias(trx, ctx, id, alias, normalizeText(alias));
    await writeAuditLog(trx, ctx, {
      action: 'add_alias',
      entityType: 'product_alias',
      entityId: created.id,
      after: created,
    });
    return created;
  });
}

export async function search(ctx, q) {
  const normalized = normalizeText(q);
  if (!normalized) return [];
  return repo.searchProducts(db, ctx, normalized, 5);
}
