export async function up(knex) {
  await knex.schema.createTable('products', (t) => {
    t.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    t.uuid('shop_id').notNullable().references('id').inTable('shops').onDelete('CASCADE');
    t.text('name').notNullable();
    t.text('name_normalized').notNullable();
    t.text('unit').notNullable().defaultTo('pcs');
    t.text('sku').nullable();
    t.text('barcode').nullable();
    t.bigInteger('mrp_paise').notNullable().defaultTo(0).checkPositive();
    t.bigInteger('sell_price_paise').notNullable().defaultTo(0);
    t.bigInteger('cost_price_paise').notNullable().defaultTo(0);
    t.decimal('reorder_level', 14, 3).notNullable().defaultTo(0);
    t.boolean('expiry_tracking').notNullable().defaultTo(false);
    t.jsonb('attributes').notNullable().defaultTo('{}');
    t.boolean('is_active').notNullable().defaultTo(true);
    t.timestamps(true, true);
  });

  await knex.raw('ALTER TABLE products DROP CONSTRAINT IF EXISTS products_mrp_paise_check;');
  await knex.raw('ALTER TABLE products ADD CONSTRAINT products_mrp_paise_check CHECK (mrp_paise >= 0);');
  await knex.raw('ALTER TABLE products ADD CONSTRAINT products_sell_price_check CHECK (sell_price_paise >= 0);');
  await knex.raw('ALTER TABLE products ADD CONSTRAINT products_cost_price_check CHECK (cost_price_paise >= 0);');

  await knex.schema.createTable('product_aliases', (t) => {
    t.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    t.uuid('shop_id').notNullable().references('id').inTable('shops').onDelete('CASCADE');
    t.uuid('product_id').notNullable().references('id').inTable('products').onDelete('CASCADE');
    t.text('alias').notNullable();
    t.text('alias_normalized').notNullable();
    t.timestamp('created_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
    t.unique(['shop_id', 'alias_normalized']);
  });

  await knex.schema.createTable('stock_transactions', (t) => {
    t.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    t.uuid('shop_id').notNullable().references('id').inTable('shops').onDelete('CASCADE');
    t.uuid('product_id').notNullable().references('id').inTable('products').onDelete('CASCADE');
    t.text('type').notNullable().checkIn(['in', 'out', 'adjust', 'reversal']);
    t.decimal('qty', 14, 3).notNullable();
    t.bigInteger('unit_cost_paise').notNullable().defaultTo(0);
    t.text('ref_type').nullable();
    t.uuid('ref_id').nullable();
    t.date('batch_expiry').nullable();
    t.uuid('reverses_id').nullable().references('id').inTable('stock_transactions');
    t.uuid('created_by').nullable().references('id').inTable('users');
    t.timestamp('created_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
  });
}

export async function down(knex) {
  await knex.schema.dropTableIfExists('stock_transactions');
  await knex.schema.dropTableIfExists('product_aliases');
  await knex.schema.dropTableIfExists('products');
}
