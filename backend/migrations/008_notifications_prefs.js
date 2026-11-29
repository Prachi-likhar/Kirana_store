export async function up(knex) {
  await knex.schema.createTable('notifications', (t) => {
    t.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    t.uuid('shop_id').notNullable().references('id').inTable('shops').onDelete('CASCADE');
    t.uuid('user_id').nullable().references('id').inTable('users').onDelete('CASCADE');
    t.text('type').notNullable();
    t.text('title_key').notNullable();
    t.jsonb('payload').notNullable().defaultTo('{}');
    t.timestamp('read_at', { useTz: true }).nullable();
    t.timestamp('created_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
  });

  await knex.schema.createTable('notification_preferences', (t) => {
    t.uuid('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE');
    t.text('type').notNullable();
    t.boolean('enabled').notNullable().defaultTo(true);
    t.text('channel').notNullable().defaultTo('in_app').checkIn(['in_app', 'push', 'whatsapp']);
    t.primary(['user_id', 'type', 'channel']);
  });
}

export async function down(knex) {
  await knex.schema.dropTableIfExists('notification_preferences');
  await knex.schema.dropTableIfExists('notifications');
}
