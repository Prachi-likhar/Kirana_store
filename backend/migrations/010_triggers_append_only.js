const APPEND_ONLY_TABLES = [
  'customer_ledger',
  'supplier_ledger',
  'stock_transactions',
  'payments',
  'audit_log',
];

export async function up(knex) {
  await knex.raw(`
    CREATE OR REPLACE FUNCTION prevent_ledger_mutation()
    RETURNS trigger AS $$
    BEGIN
      RAISE EXCEPTION 'Table % is append-only; UPDATE and DELETE are forbidden.', TG_TABLE_NAME;
    END;
    $$ LANGUAGE plpgsql;
  `);

  for (const table of APPEND_ONLY_TABLES) {
    await knex.raw(`
      CREATE TRIGGER ${table}_no_update
      BEFORE UPDATE OR DELETE ON ${table}
      FOR EACH ROW EXECUTE FUNCTION prevent_ledger_mutation();
    `);
  }
}

export async function down(knex) {
  for (const table of APPEND_ONLY_TABLES) {
    await knex.raw(`DROP TRIGGER IF EXISTS ${table}_no_update ON ${table};`);
  }
  await knex.raw('DROP FUNCTION IF EXISTS prevent_ledger_mutation();');
}
