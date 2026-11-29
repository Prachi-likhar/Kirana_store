export async function up(knex) {
  await knex.schema.createTable('salary_advances', (t) => {
    t.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    t.uuid('shop_id').notNullable().references('id').inTable('shops').onDelete('CASCADE');
    t.uuid('employee_id').notNullable().references('id').inTable('employees').onDelete('CASCADE');
    t.bigInteger('amount_paise').notNullable();
    t.date('given_on').notNullable().defaultTo(knex.raw('CURRENT_DATE'));
    t.bigInteger('recovered_paise').notNullable().defaultTo(0);
    t.text('note').nullable();
    t.timestamps(true, true);
  });

  await knex.raw('ALTER TABLE salary_advances ADD CONSTRAINT salary_advances_amount_check CHECK (amount_paise > 0);');
  await knex.raw('ALTER TABLE salary_advances ADD CONSTRAINT salary_advances_rec_check CHECK (recovered_paise >= 0 AND recovered_paise <= amount_paise);');

  await knex.schema.createTable('salary_payments', (t) => {
    t.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    t.uuid('shop_id').notNullable().references('id').inTable('shops').onDelete('CASCADE');
    t.uuid('employee_id').notNullable().references('id').inTable('employees').onDelete('CASCADE');
    t.date('period_month').notNullable();
    t.bigInteger('gross_paise').notNullable();
    t.bigInteger('deductions_paise').notNullable().defaultTo(0);
    t.bigInteger('advances_recovered_paise').notNullable().defaultTo(0);
    t.bigInteger('bonus_paise').notNullable().defaultTo(0);
    t.bigInteger('net_paise').notNullable();
    t.jsonb('breakdown').notNullable();
    t.date('paid_on').notNullable().defaultTo(knex.raw('CURRENT_DATE'));
    t.timestamps(true, true);
    t.unique(['shop_id', 'employee_id', 'period_month']);
  });
}

export async function down(knex) {
  await knex.schema.dropTableIfExists('salary_payments');
  await knex.schema.dropTableIfExists('salary_advances');
}
