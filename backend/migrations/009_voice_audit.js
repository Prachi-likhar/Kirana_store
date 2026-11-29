export async function up(knex) {
  await knex.schema.createTable('voice_commands', (t) => {
    t.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    t.uuid('shop_id').notNullable().references('id').inTable('shops').onDelete('CASCADE');
    t.uuid('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE');
    t.text('transcript').notNullable();
    t.jsonb('interpreted_json').nullable();
    t.text('status')
      .notNullable()
      .defaultTo('received')
      .checkIn([
        'received',
        'interpreted',
        'needs_clarification',
        'awaiting_confirmation',
        'executed',
        'cancelled',
        'rejected',
        'failed',
        'undone',
      ]);
    t.text('idempotency_key').notNullable();
    t.text('content_hash').nullable();
    t.timestamp('executed_at', { useTz: true }).nullable();
    t.timestamp('undo_until', { useTz: true }).nullable();
    t.jsonb('result_json').nullable();
    t.timestamps(true, true);
    t.unique(['shop_id', 'idempotency_key']);
  });

  await knex.schema.createTable('audit_log', (t) => {
    t.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    t.uuid('shop_id').notNullable().references('id').inTable('shops').onDelete('CASCADE');
    t.uuid('user_id').nullable().references('id').inTable('users');
    t.text('action').notNullable();
    t.text('entity_type').notNullable();
    t.uuid('entity_id').nullable();
    t.jsonb('before').nullable();
    t.jsonb('after').nullable();
    t.uuid('voice_command_id').nullable().references('id').inTable('voice_commands');
    t.timestamp('at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
  });
}

export async function down(knex) {
  await knex.schema.dropTableIfExists('audit_log');
  await knex.schema.dropTableIfExists('voice_commands');
}
