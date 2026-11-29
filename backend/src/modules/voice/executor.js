import { db } from '../../db/knex.js';
import { withTransaction, scoped } from '../../db/tx.js';
import { AppError, notFound } from '../../lib/errors.js';
import { toPaise } from '../../lib/money.js';
import { writeAuditLog } from '../../lib/audit.js';
import * as salesService from '../sales/service.js';
import * as stockService from '../stock/service.js';
import * as productsService from '../products/service.js';
import * as khataService from '../khata/service.js';
import * as expensesService from '../expenses/service.js';
import { renderTemplate } from './templates/index.js';

const UNDO_WINDOW_MS = 60 * 1000;

export async function confirmCommand(ctx, commandId, overrides = {}, locale = 'hi') {
  const cmd = await scoped(db, 'voice_commands', ctx).where({ id: commandId }).first();
  if (!cmd) throw notFound('Voice command not found');

  // Idempotent confirm
  if (cmd.status === 'executed' && cmd.result_json) {
    return cmd.result_json;
  }
  if (cmd.status === 'cancelled' || cmd.status === 'undone') {
    throw new AppError('CONFLICT', `Cannot confirm command in status ${cmd.status}`, 409);
  }

  const parsed = typeof cmd.interpreted_json === 'string'
    ? JSON.parse(cmd.interpreted_json)
    : cmd.interpreted_json;

  const operations = parsed?.operations || [];
  const results = [];
  const voiceCtx = { ...ctx, voiceCommandId: commandId };

  for (const op of operations) {
    const ent = { ...op.entities, ...(overrides[op.id] || {}) };
    if (op.intent === 'add_product' && (ent.product || ent.productName)) {
      const pricePaise = ent.amount ? toPaise(ent.amount) : 0;
      const created = await productsService.create(voiceCtx, {
        name: ent.productName || ent.product,
        unit: ent.unit || 'pcs',
        sellPricePaise: pricePaise,
        mrpPaise: pricePaise,
      });
      if (ent.qty && Number(ent.qty) > 0) {
        await stockService.stockIn(voiceCtx, { productId: created.id, qty: ent.qty });
      }
      results.push({ intent: 'add_product', id: created.id, name: created.name });
    } else if (op.intent === 'sale' && ent.productId && ent.qty) {
      const sale = await salesService.create(voiceCtx, {
        customerId: ent.personId || null,
        paymentMode: ent.paymentMode || 'cash',
        saleDate: ent.resolvedDate,
        lines: [{ productId: ent.productId, qty: ent.qty }],
      });
      results.push({ intent: 'sale', id: sale.id, totalPaise: sale.totalPaise });
    } else if (op.intent === 'stock_in' && ent.productId && ent.qty) {
      const tx = await stockService.stockIn(voiceCtx, {
        productId: ent.productId,
        qty: ent.qty,
      });
      results.push({ intent: 'stock_in', id: tx.id });
    } else if (op.intent === 'khata_credit' && ent.personId && ent.amount) {
      const entry = await khataService.recordCredit(voiceCtx, {
        customerId: ent.personId,
        amountPaise: toPaise(ent.amount),
        entryDate: ent.resolvedDate,
      });
      results.push({ intent: 'khata_credit', id: entry.id });
    } else if (op.intent === 'khata_payment' && ent.personId && ent.amount) {
      const pay = await khataService.recordPayment(voiceCtx, {
        customerId: ent.personId,
        amountPaise: toPaise(ent.amount),
        paidOn: ent.resolvedDate,
      });
      results.push({ intent: 'khata_payment', id: pay.paymentId });
    } else if (op.intent === 'expense_add' && ent.amount) {
      const exp = await expensesService.create(voiceCtx, {
        category: ent.product || 'general',
        amountPaise: toPaise(ent.amount),
        expenseDate: ent.resolvedDate,
      });
      results.push({ intent: 'expense_add', id: exp.id });
    }
  }

  const undoUntil = new Date(Date.now() + UNDO_WINDOW_MS);
  const response = {
    voiceCommandId: commandId,
    status: 'executed',
    results,
    undoUntil: undoUntil.toISOString(),
    spokenText: renderTemplate(locale, 'executed_ok', { summary: `${results.length} operation(s)` }),
  };

  await db('voice_commands')
    .where({ id: commandId })
    .update({
      status: 'executed',
      executed_at: db.fn.now(),
      undo_until: undoUntil,
      result_json: JSON.stringify(response),
      updated_at: db.fn.now(),
    });

  return response;
}

export async function cancelCommand(ctx, commandId, locale = 'hi') {
  const cmd = await scoped(db, 'voice_commands', ctx).where({ id: commandId }).first();
  if (!cmd) throw notFound('Voice command not found');
  await scoped(db, 'voice_commands', ctx)
    .where({ id: commandId })
    .update({ status: 'cancelled', updated_at: db.fn.now() });
  return {
    voiceCommandId: commandId,
    status: 'cancelled',
    spokenText: renderTemplate(locale, 'cancelled_ok'),
  };
}

export async function undoCommand(ctx, commandId, locale = 'hi') {
  const cmd = await scoped(db, 'voice_commands', ctx).where({ id: commandId }).first();
  if (!cmd) throw notFound('Voice command not found');
  if (cmd.user_id !== ctx.userId) {
    throw new AppError('FORBIDDEN_ROLE', 'Only the creator can undo this command', 403);
  }
  if (cmd.status !== 'executed') {
    throw new AppError('CONFLICT', 'Only executed commands can be undone', 409);
  }
  if (cmd.undo_until && new Date(cmd.undo_until) < new Date()) {
    throw new AppError('CONFLICT', 'Undo window has expired', 409);
  }

  const parsedResult = typeof cmd.result_json === 'string'
    ? JSON.parse(cmd.result_json)
    : cmd.result_json;

  for (const r of parsedResult?.results || []) {
    if (r.intent === 'sale' && r.id) {
      await salesService.reverse(ctx, r.id);
    }
  }

  await withTransaction(async (trx) => {
    await scoped(trx, 'voice_commands', ctx)
      .where({ id: commandId })
      .update({ status: 'undone', updated_at: trx.fn.now() });

    await writeAuditLog(trx, ctx, {
      action: 'undo_voice_command',
      entityType: 'voice_command',
      entityId: commandId,
      before: { status: 'executed' },
      after: { status: 'undone' },
    });
  });

  return {
    voiceCommandId: commandId,
    status: 'undone',
    spokenText: renderTemplate(locale, 'undone_ok'),
  };
}
