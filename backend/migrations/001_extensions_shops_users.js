export async function up(knex) {
  await knex.raw('CREATE EXTENSION IF NOT EXISTS pgcrypto;');
  await knex.raw('CREATE EXTENSION IF NOT EXISTS pg_trgm;');

  await knex.schema.createTable('shops', (t) => {
    t.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    t.text('name').notNullable();
    t.uuid('owner_user_id').nullable();
    t.text('business_type')
      .notNullable()
      .defaultTo('general')
      .checkIn([
        'kirana',
        'retail',
        'wholesale',
        'pharmacy',
        'apparel',
        'electronics',
        'hardware',
        'services',
        'general',
      ]);
    t.text('timezone').notNullable().defaultTo('Asia/Kolkata');
    t.text('default_language').notNullable().defaultTo('hi');
    t.jsonb('settings').notNullable().defaultTo('{}');
    t.timestamps(true, true);
  });

  await knex.schema.createTable('users', (t) => {
    t.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    t.uuid('shop_id').notNullable().references('id').inTable('shops').onDelete('CASCADE');
    t.text('name').notNullable();
    t.text('phone').notNullable();
    t.text('pin_hash').notNullable();
    t.text('role').notNullable().checkIn(['owner', 'employee']);
    t.boolean('is_active').notNullable().defaultTo(true);
    t.timestamps(true, true);
    t.unique(['shop_id', 'phone']);
  });

  await knex.schema.createTable('user_language_preferences', (t) => {
    t.uuid('user_id').primary().references('id').inTable('users').onDelete('CASCADE');
    t.text('language')
      .notNullable()
      .defaultTo('hi')
      .checkIn(['hi', 'hinglish', 'en', 'mr', 'gu', 'bn', 'ta', 'te']);
    t.boolean('tts_enabled').notNullable().defaultTo(true);
    t.timestamps(true, true);
  });

  await knex.schema.createTable('refresh_tokens', (t) => {
    t.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    t.uuid('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE');
    t.text('token_hash').notNullable().unique();
    t.uuid('family_id').notNullable();
    t.timestamp('expires_at', { useTz: true }).notNullable();
    t.timestamp('revoked_at', { useTz: true }).nullable();
    t.timestamp('created_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
  });
}

export async function down(knex) {
  await knex.schema.dropTableIfExists('refresh_tokens');
  await knex.schema.dropTableIfExists('user_language_preferences');
  await knex.schema.dropTableIfExists('users');
  await knex.schema.dropTableIfExists('shops');
}
