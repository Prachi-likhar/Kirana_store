import { db } from '../../db/knex.js';
import { scoped } from '../../db/tx.js';
import { normalizeText } from '../../lib/text.js';
import { todayInTz } from '../../lib/dates.js';
import * as productsRepo from '../products/repo.js';

/**
 * Resolve relative Hindi/English date words ("aaj", "kal", "parso")
 * in the shop's configured timezone.
 */
export function resolveRelativeDate(dateToken, tz = 'Asia/Kolkata', now = new Date()) {
  const todayStr = todayInTz(tz, now);
  if (!dateToken) return todayStr;

  const trimmed = String(dateToken).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;

  const clean = normalizeText(trimmed);
  if (['aaj', 'today'].includes(clean)) return todayStr;

  const base = new Date(`${todayStr}T00:00:00Z`);
  if (['kal', 'yesterday'].includes(clean)) {
    base.setUTCDate(base.getUTCDate() - 1);
    return base.toISOString().slice(0, 10);
  }
  if (['parso', 'day before yesterday'].includes(clean)) {
    base.setUTCDate(base.getUTCDate() - 2);
    return base.toISOString().slice(0, 10);
  }
  return todayStr;
}

/**
 * Resolve product & person entities against shop-scoped DB rows.
 */
export async function resolveOperationEntities(trx, ctx, op) {
  const clarifications = [];
  const resolved = { ...op.entities };

  if (op.entities?.product && op.intent !== 'add_product') {
    const matches = await productsRepo.searchProducts(trx, ctx, normalizeText(op.entities.product), 5);
    if (matches.length === 1 && matches[0].score >= 0.85) {
      resolved.productId = matches[0].id;
      resolved.productName = matches[0].name;
      resolved.unit = resolved.unit || matches[0].unit;
    } else if (matches.length > 0) {
      clarifications.push({
        id: `clarify_product_${op.id}`,
        kind: 'product',
        question: `Select product for "${op.entities.product}"`,
        options: matches.map((m) => ({
          value: m.id,
          label: m.name,
          hint: `${m.unit} | Stock: ${m.stockQty ?? '?'}`,
        })),
      });
    } else {
      clarifications.push({
        id: `create_product_${op.id}`,
        kind: 'create_entity',
        question: `Product "${op.entities.product}" not found. Create new?`,
        options: [{ value: op.entities.product, label: `Create "${op.entities.product}"` }],
      });
    }
  }

  if (op.entities?.person) {
    const normPerson = normalizeText(op.entities.person);
    const table = op.intent === 'supplier_payment' ? 'suppliers' : 'customers';
    const matches = await scoped(trx, table, ctx)
      .where('is_active', true)
      .whereRaw('name_normalized % ? OR name_normalized LIKE ?', [normPerson, `%${normPerson}%`])
      .limit(5);

    if (matches.length === 1) {
      resolved.personId = matches[0].id;
      resolved.personName = matches[0].name;
    } else if (matches.length > 1) {
      clarifications.push({
        id: `clarify_person_${op.id}`,
        kind: 'person',
        question: `Multiple matches found for "${op.entities.person}". Please select:`,
        options: matches.map((m) => ({
          value: m.id,
          label: m.name,
          hint: m.phone ? `मोबाइल ...${String(m.phone).slice(-4)}` : 'No phone',
        })),
      });
    } else {
      clarifications.push({
        id: `create_person_${op.id}`,
        kind: 'create_entity',
        question: `"${op.entities.person}" not found. Create new?`,
        options: [{ value: op.entities.person, label: `Create "${op.entities.person}"` }],
      });
    }
  }

  resolved.resolvedDate = resolveRelativeDate(op.entities?.date, ctx.tz);
  return { resolved, clarifications };
}

export async function getCatalogHints(ctx) {
  const products = await scoped(db, 'products', ctx)
    .where('is_active', true)
    .select('name', 'unit')
    .limit(50);
  const customers = await scoped(db, 'customers', ctx)
    .where('is_active', true)
    .select('name')
    .limit(30);
  return {
    products: products.map((p) => `${p.name} (${p.unit})`),
    customers: customers.map((c) => c.name),
  };
}
