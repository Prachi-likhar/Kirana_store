import crypto from 'node:crypto';
import { db } from '../../db/knex.js';
import { scoped } from '../../db/tx.js';
import { VOICE_CONFIDENCE_THRESHOLD } from '../../config/constants.js';
import { AppError } from '../../lib/errors.js';
import { todayInTz } from '../../lib/dates.js';
import { computeContentHash } from '../../lib/idempotency.js';
import { canPerform } from '../auth/permissions.js';
import { READ_ONLY_INTENTS } from './schema.js';
import { interpretWithLlm } from './providers/llm/index.js';
import { getCatalogHints, resolveOperationEntities } from './resolver.js';
import { renderTemplate } from './templates/index.js';

const INTENT_PERMISSION_MAP = {
  sale: 'intent:sale_create',
  stock_in: 'intent:stock_in',
  add_product: 'products:manage',
  khata_credit: 'intent:khata_credit',
  khata_payment: 'intent:khata_payment',
  supplier_payment: 'suppliers:manage',
  expense_add: 'intent:expense_log',
  attendance_mark: 'intent:attendance_mark',
  salary_query: 'intent:salary_query',
  stock_query: 'products:manage',
  balance_query: 'finance:read',
  report_query: 'finance:read',
  reorder_suggestion: 'insights:read',
};

export async function interpretCommand(ctx, { transcript, idempotencyKey, locale = 'hi', force = false }) {
  // 1. Idempotency check
  const existingByKey = await scoped(db, 'voice_commands', ctx)
    .where({ idempotency_key: idempotencyKey })
    .first();
  if (existingByKey && existingByKey.result_json) {
    return existingByKey.result_json;
  }

  const shop = await db('shops').where({ id: ctx.shopId }).first();
  const catalogHints = await getCatalogHints(ctx);
  const today = todayInTz(ctx.tz);

  const interpreted = await interpretWithLlm({
    transcript,
    locale,
    today,
    tz: ctx.tz,
    businessType: shop?.business_type || 'general',
    catalogHints,
  });

  const operations = interpreted.operations.map((op) => ({
    id: crypto.randomUUID(),
    ...op,
  }));

  const contentHash = computeContentHash(operations.map((o) => ({ intent: o.intent, entities: o.entities })));

  // 2. 2-minute duplicate guard
  if (!force) {
    const twoMinAgo = new Date(Date.now() - 2 * 60 * 1000);
    const dup = await scoped(db, 'voice_commands', ctx)
      .where({ user_id: ctx.userId, content_hash: contentHash })
      .where('created_at', '>=', twoMinAgo)
      .first();
    if (dup) {
      throw new AppError(
        'DUPLICATE_COMMAND',
        'Similar command was submitted within the last 2 minutes',
        409,
        { previousCommandId: dup.id, canForce: true },
      );
    }
  }

  // 3. Enforce RBAC per intent
  for (const op of operations) {
    const perm = INTENT_PERMISSION_MAP[op.intent];
    if (perm && !canPerform(ctx.role, perm)) {
      throw new AppError(
        'FORBIDDEN_ROLE',
        'Insufficient permissions for requested voice intent',
        403,
        {},
        'errors.employee_restricted',
      );
    }
  }

  // 4. Resolve entities & check confidence
  const allClarifications = [];
  let minConfidence = 1;
  const resolvedOps = [];

  for (const op of operations) {
    if (op.confidence < minConfidence) minConfidence = op.confidence;
    const { resolved, clarifications } = await resolveOperationEntities(db, ctx, op);
    allClarifications.push(...clarifications);
    resolvedOps.push({ ...op, entities: resolved });
  }

  const needsClarification =
    minConfidence < VOICE_CONFIDENCE_THRESHOLD ||
    allClarifications.length > 0 ||
    resolvedOps.some((o) => o.ambiguities?.length > 0);

  const isReadOnly = resolvedOps.every((o) => READ_ONLY_INTENTS.has(o.intent));
  let status = 'awaiting_confirmation';
  if (needsClarification) status = 'needs_clarification';
  else if (isReadOnly) status = 'interpreted';

  const summaryText = resolvedOps
    .map((o) => {
      const e = o.entities || {};
      if (o.intent === 'add_product') {
        return `Add Product: ${e.product || '?'} (${e.unit || 'pcs'}${e.amount ? `, ₹${e.amount}` : ''}${e.qty ? `, Stock: ${e.qty}` : ''})`;
      }
      if (o.intent === 'sale') {
        return `Sale: ${e.qty || '?'} ${e.unit || ''} ${e.productName || e.product || '?'} (${e.paymentMode || 'cash'})`;
      }
      if (o.intent === 'stock_in') {
        return `Stock In: ${e.qty || '?'} ${e.unit || ''} ${e.productName || e.product || '?'}`;
      }
      if (o.intent === 'khata_credit' || o.intent === 'khata_payment') {
        return `${o.intent === 'khata_credit' ? 'Khata Credit' : 'Khata Payment'}: ${e.personName || e.person || '?'} ₹${e.amount || '?'}`;
      }
      return `${o.intent}${e.productName ? ` (${e.productName})` : ''}`;
    })
    .join(', ');

  const spokenText = needsClarification
    ? renderTemplate(locale, allClarifications.length > 0 ? 'clarify_needed' : 'low_confidence')
    : renderTemplate(locale, 'confirm_prompt', { summary: summaryText });

  const [saved] = await db('voice_commands')
    .insert({
      shop_id: ctx.shopId,
      user_id: ctx.userId,
      transcript,
      interpreted_json: JSON.stringify({ operations: resolvedOps }),
      status,
      idempotency_key: idempotencyKey,
      content_hash: contentHash,
    })
    .returning('*');

  const payload = {
    voiceCommandId: saved.id,
    status,
    operations: resolvedOps,
    clarifications: allClarifications,
    card: {
      title: summaryText,
      lines: resolvedOps.map((o) => ({
        text: `${o.intent}: ${JSON.stringify(o.entities)}`,
        date: o.entities.resolvedDate,
      })),
      warnings: minConfidence < VOICE_CONFIDENCE_THRESHOLD ? ['Low confidence'] : [],
    },
    spokenText,
    requiresConfirmation: !needsClarification && !isReadOnly,
  };

  await db('voice_commands')
    .where({ id: saved.id })
    .update({ result_json: JSON.stringify(payload) });

  return payload;
}
