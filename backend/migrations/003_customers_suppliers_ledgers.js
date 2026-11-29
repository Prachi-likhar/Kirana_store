export async function up(knex) {
  await knex.schema.createTable('customers', (t) => {
    t.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    t.uuid('shop_id').notNullable().references('id').inTable('shops').onDelete('CASCADE');
    t.text('name').notNullable();
    t.text('name_normalized').notNullable();
    t.text('phone').nullable();
    t.bigInteger('credit_limit_paise').notNullable().defaultTo(0);
    t.boolean('is_active').notNullable().defaultTo(true);
    t.timestamps(true, true);
  });

  await knex.raw(`
    ALTER TABLE customers
    ADD COLUMN phone_last4 text GENERATED ALWAYS AS (right(coalesce(phone, ''), 4)) STORED;
  `);
  await knex.raw('ALTER TABLE customers ADD CONSTRAINT customers_credit_limit_check CHECK (credit_limit_paise >= 0);');

  await knex.schema.createTable('suppliers', (t) => {
    t.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    t.uuid('shop_id').notNullable().references('id').inTable('shops').onDelete('CASCADE');
    t.text('name').notNullable();
    t.text('name_normalized').notNullable();
    t.text('phone').nullable();
    t.text('gstin').nullable();
    t.boolean('is_active').notNullable().defaultTo(true);
    t.timestamps(true, true);
  });

  await knex.schema.createTable('customer_ledger', (t) => {
    t.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    t.uuid('shop_id').notNullable().references('id').inTable('shops').onDelete('CASCADE');
    t.uuid('customer_id').notNullable().references('id').inTable('customers').onDelete('CASCADE');
    t.text('entry_type').notNullable().checkIn(['credit_sale', 'payment', 'reversal']);
    t.bigInteger('amount_paise').notNullable();
    t.text('ref_type').nullable();
    t.uuid('ref_id').nullable();
    t.date('entry_date').notNullable().defaultTo(knex.raw('CURRENT_DATE'));
    t.text('note').nullable();
    t.timestamp('created_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
  });

  await knex.schema.createTable('supplier_ledger', (t) => {
    t.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    t.uuid('shop_id').notNullable().references('id').inTable('shops').onDelete('CASCADE');
    t.uuid('supplier_id').notNullable().references('id').inTable('suppliers').onDelete('CASCADE');
    t.text('entry_type').notNullable().checkIn(['purchase', 'payment', 'reversal']);
    t.bigInteger('amount_paise').notNullable();
    t.text('ref_type').nullable();
    t.uuid('ref_id').nullable();
    t.date('entry_date').notNullable().defaultTo(knex.raw('CURRENT_DATE'));
    t.text('note').nullable();
    t.timestamp('created_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
  });
}

export async function down(knex) {
  await knex.schema.dropTableIfExists('supplier_ledger');
  await knex.schema.dropTableIfExists('customer_ledger');
  await knex.schema.dropTableIfExists('suppliers');
  await knex.schema.dropTableIfExists('customers');
}
