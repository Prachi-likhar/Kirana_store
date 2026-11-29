export async function up(knex) {
  await knex.schema.createTable('sales', (t) => {
    t.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    t.uuid('shop_id').notNullable().references('id').inTable('shops').onDelete('CASCADE');
    t.uuid('customer_id').nullable().references('id').inTable('customers');
    t.date('sale_date').notNullable().defaultTo(knex.raw('CURRENT_DATE'));
    t.text('payment_mode').notNullable().checkIn(['cash', 'upi', 'credit']);
    t.bigInteger('total_paise').notNullable();
    t.bigInteger('cogs_paise').notNullable().defaultTo(0);
    t.text('status').notNullable().defaultTo('active').checkIn(['active', 'reversed']);
    t.uuid('created_by').nullable().references('id').inTable('users');
    t.timestamps(true, true);
  });

  await knex.raw('ALTER TABLE sales ADD CONSTRAINT sales_total_paise_check CHECK (total_paise >= 0);');

  await knex.schema.createTable('sale_lines', (t) => {
    t.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    t.uuid('shop_id').notNullable().references('id').inTable('shops').onDelete('CASCADE');
    t.uuid('sale_id').notNullable().references('id').inTable('sales').onDelete('CASCADE');
    t.uuid('product_id').notNullable().references('id').inTable('products');
    t.decimal('qty', 14, 3).notNullable();
    t.bigInteger('unit_price_paise').notNullable();
    t.bigInteger('unit_cost_paise').notNullable().defaultTo(0);
  });

  await knex.schema.createTable('purchases', (t) => {
    t.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    t.uuid('shop_id').notNullable().references('id').inTable('shops').onDelete('CASCADE');
    t.uuid('supplier_id').notNullable().references('id').inTable('suppliers');
    t.date('purchase_date').notNullable().defaultTo(knex.raw('CURRENT_DATE'));
    t.bigInteger('total_paise').notNullable();
    t.bigInteger('paid_paise').notNullable().defaultTo(0);
    t.text('status').notNullable().defaultTo('active').checkIn(['active', 'reversed']);
    t.uuid('created_by').nullable().references('id').inTable('users');
    t.timestamps(true, true);
  });

  await knex.raw('ALTER TABLE purchases ADD CONSTRAINT purchases_total_check CHECK (total_paise >= 0);');
  await knex.raw('ALTER TABLE purchases ADD CONSTRAINT purchases_paid_check CHECK (paid_paise >= 0);');

  await knex.schema.createTable('purchase_lines', (t) => {
    t.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    t.uuid('shop_id').notNullable().references('id').inTable('shops').onDelete('CASCADE');
    t.uuid('purchase_id').notNullable().references('id').inTable('purchases').onDelete('CASCADE');
    t.uuid('product_id').notNullable().references('id').inTable('products');
    t.decimal('qty', 14, 3).notNullable();
    t.bigInteger('unit_cost_paise').notNullable();
    t.date('batch_expiry').nullable();
  });

  await knex.schema.createTable('payments', (t) => {
    t.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    t.uuid('shop_id').notNullable().references('id').inTable('shops').onDelete('CASCADE');
    t.text('direction').notNullable().checkIn(['in', 'out']);
    t.text('party_type').notNullable().checkIn(['customer', 'supplier', 'salary', 'expense']);
    t.uuid('party_id').nullable();
    t.text('mode').notNullable().checkIn(['cash', 'upi', 'bank']);
    t.bigInteger('amount_paise').notNullable();
    t.date('paid_on').notNullable().defaultTo(knex.raw('CURRENT_DATE'));
    t.text('ref_type').nullable();
    t.uuid('ref_id').nullable();
    t.text('note').nullable();
    t.uuid('created_by').nullable().references('id').inTable('users');
    t.timestamp('created_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
  });

  await knex.raw('ALTER TABLE payments ADD CONSTRAINT payments_amount_check CHECK (amount_paise > 0);');
}

export async function down(knex) {
  await knex.schema.dropTableIfExists('payments');
  await knex.schema.dropTableIfExists('purchase_lines');
  await knex.schema.dropTableIfExists('purchases');
  await knex.schema.dropTableIfExists('sale_lines');
  await knex.schema.dropTableIfExists('sales');
}
