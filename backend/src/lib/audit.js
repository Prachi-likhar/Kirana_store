/**
 * Append-only audit log writer. Must be called inside the same transaction
 * as any state-mutating write operation.
 */
export async function writeAuditLog(trx, ctx, entry) {
  await trx('audit_log').insert({
    shop_id: ctx.shopId,
    user_id: ctx.userId || null,
    action: entry.action,
    entity_type: entry.entityType,
    entity_id: entry.entityId || null,
    before: entry.before ? JSON.stringify(entry.before) : null,
    after: entry.after ? JSON.stringify(entry.after) : null,
    voice_command_id: ctx.voiceCommandId || entry.voiceCommandId || null,
  });
}
