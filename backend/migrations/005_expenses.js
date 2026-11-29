export async function up(knex) {
  await knex.schema.createTable('expenses', (t) => {
    t.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    t.uuid('shop_id').notNullable().references('id').inTable('shops').onDelete('CASCADE');
    t.text('category').notNullable();
    t.bigInteger('amount_paise').notNullable();
    t.date('expense_date').notNullable().defaultTo(knex.raw('CURRENT_DATE'));
    t.text('paid_mode').notNullable().checkIn(['cash', 'upi', 'bank']);
    t.text('note').nullable();
    t.text('status').notNullable().defaultTo('active').checkIn(['active', 'reversed']);
    t.uuid('created_by').nullable().references('id').inTable('users');
    t.timestamps(true, true);
  });

  await knex.raw('ALTER TABLE expenses ADD CONSTRAINT expenses_amount_check CHECK (amount_paise > 0);');
}

export async function down(knex) {
  await knex.schema.dropTableIfExists('expenses');
}
