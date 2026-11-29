export async function up(knex) {
  await knex.schema.createTable('employees', (t) => {
    t.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    t.uuid('shop_id').notNullable().references('id').inTable('shops').onDelete('CASCADE');
    t.uuid('user_id').nullable().unique().references('id').inTable('users');
    t.text('name').notNullable();
    t.text('phone').notNullable();
    t.date('joined_on').notNullable().defaultTo(knex.raw('CURRENT_DATE'));
    t.boolean('is_active').notNullable().defaultTo(true);
    t.timestamps(true, true);
  });

  await knex.schema.createTable('salary_structures', (t) => {
    t.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    t.uuid('shop_id').notNullable().references('id').inTable('shops').onDelete('CASCADE');
    t.uuid('employee_id').notNullable().references('id').inTable('employees').onDelete('CASCADE');
    t.text('wage_type').notNullable().checkIn(['monthly', 'daily']);
    t.bigInteger('base_paise').notNullable();
    t.integer('paid_leave_per_month').notNullable().defaultTo(2);
    t.jsonb('deduction_rules').notNullable().defaultTo('{}');
    t.jsonb('bonus_rules').notNullable().defaultTo('{}');
    t.date('effective_from').notNullable().defaultTo(knex.raw('CURRENT_DATE'));
    t.date('effective_to').nullable();
    t.timestamps(true, true);
  });

  await knex.raw('ALTER TABLE salary_structures ADD CONSTRAINT salary_base_check CHECK (base_paise >= 0);');
  await knex.raw(
    'CREATE UNIQUE INDEX idx_salary_structures_active ON salary_structures (shop_id, employee_id) WHERE effective_to IS NULL;',
  );

  await knex.schema.createTable('attendance', (t) => {
    t.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    t.uuid('shop_id').notNullable().references('id').inTable('shops').onDelete('CASCADE');
    t.uuid('employee_id').notNullable().references('id').inTable('employees').onDelete('CASCADE');
    t.date('date').notNullable();
    t.text('status')
      .notNullable()
      .checkIn(['present', 'absent', 'half_day', 'paid_leave', 'unpaid_leave']);
    t.uuid('marked_by').nullable().references('id').inTable('users');
    t.timestamps(true, true);
    t.unique(['shop_id', 'employee_id', 'date']);
  });

  await knex.schema.createTable('leave_requests', (t) => {
    t.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    t.uuid('shop_id').notNullable().references('id').inTable('shops').onDelete('CASCADE');
    t.uuid('employee_id').notNullable().references('id').inTable('employees').onDelete('CASCADE');
    t.date('from_date').notNullable();
    t.date('to_date').notNullable();
    t.text('reason').nullable();
    t.text('status').notNullable().defaultTo('pending').checkIn(['pending', 'approved', 'rejected']);
    t.uuid('decided_by').nullable().references('id').inTable('users');
    t.timestamps(true, true);
  });

  await knex.raw('ALTER TABLE leave_requests ADD CONSTRAINT leave_dates_check CHECK (to_date >= from_date);');

  await knex.schema.createTable('leave_balances', (t) => {
    t.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    t.uuid('shop_id').notNullable().references('id').inTable('shops').onDelete('CASCADE');
    t.uuid('employee_id').notNullable().references('id').inTable('employees').onDelete('CASCADE');
    t.integer('year').notNullable();
    t.decimal('paid_total', 5, 1).notNullable().defaultTo(0);
    t.decimal('paid_used', 5, 1).notNullable().defaultTo(0);
    t.timestamps(true, true);
    t.unique(['shop_id', 'employee_id', 'year']);
  });

  await knex.raw('ALTER TABLE leave_balances ADD CONSTRAINT leave_balance_check CHECK (paid_used <= paid_total);');
}

export async function down(knex) {
  await knex.schema.dropTableIfExists('leave_balances');
  await knex.schema.dropTableIfExists('leave_requests');
  await knex.schema.dropTableIfExists('attendance');
  await knex.schema.dropTableIfExists('salary_structures');
  await knex.schema.dropTableIfExists('employees');
}
