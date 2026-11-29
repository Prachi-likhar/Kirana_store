export async function up(knex) {
  // Composite (shop_id, ...) indexes for tenant-isolated queries
  await knex.raw('CREATE INDEX idx_users_shop_phone ON users (shop_id, phone);');
  await knex.raw('CREATE INDEX idx_products_shop_active ON products (shop_id, is_active);');
  await knex.raw('CREATE INDEX idx_products_name_trgm ON products USING gin (name_normalized gin_trgm_ops);');
  await knex.raw('CREATE INDEX idx_product_aliases_trgm ON product_aliases USING gin (alias_normalized gin_trgm_ops);');
  await knex.raw('CREATE INDEX idx_stock_tx_shop_product ON stock_transactions (shop_id, product_id);');
  await knex.raw('CREATE INDEX idx_customers_shop_active ON customers (shop_id, is_active);');
  await knex.raw('CREATE INDEX idx_customers_name_trgm ON customers USING gin (name_normalized gin_trgm_ops);');
  await knex.raw('CREATE INDEX idx_customer_ledger_shop_cust ON customer_ledger (shop_id, customer_id, entry_date);');
  await knex.raw('CREATE INDEX idx_supplier_ledger_shop_supp ON supplier_ledger (shop_id, supplier_id, entry_date);');
  await knex.raw('CREATE INDEX idx_sales_shop_date ON sales (shop_id, sale_date);');
  await knex.raw('CREATE INDEX idx_purchases_shop_date ON purchases (shop_id, purchase_date);');
  await knex.raw('CREATE INDEX idx_payments_shop_paid_on ON payments (shop_id, paid_on);');
  await knex.raw('CREATE INDEX idx_expenses_shop_date ON expenses (shop_id, expense_date);');
  await knex.raw('CREATE INDEX idx_attendance_shop_emp_date ON attendance (shop_id, employee_id, date);');
  await knex.raw('CREATE INDEX idx_notifications_shop_user ON notifications (shop_id, user_id, read_at);');
  await knex.raw('CREATE INDEX idx_voice_commands_dedupe ON voice_commands (shop_id, user_id, content_hash, created_at);');
  await knex.raw('CREATE INDEX idx_audit_log_shop_at ON audit_log (shop_id, at);');
}

export async function down(knex) {
  await knex.raw('DROP INDEX IF EXISTS idx_audit_log_shop_at;');
  await knex.raw('DROP INDEX IF EXISTS idx_voice_commands_dedupe;');
  await knex.raw('DROP INDEX IF EXISTS idx_notifications_shop_user;');
  await knex.raw('DROP INDEX IF EXISTS idx_attendance_shop_emp_date;');
  await knex.raw('DROP INDEX IF EXISTS idx_expenses_shop_date;');
  await knex.raw('DROP INDEX IF EXISTS idx_payments_shop_paid_on;');
  await knex.raw('DROP INDEX IF EXISTS idx_purchases_shop_date;');
  await knex.raw('DROP INDEX IF EXISTS idx_sales_shop_date;');
  await knex.raw('DROP INDEX IF EXISTS idx_supplier_ledger_shop_supp;');
  await knex.raw('DROP INDEX IF EXISTS idx_customer_ledger_shop_cust;');
  await knex.raw('DROP INDEX IF EXISTS idx_customers_name_trgm;');
  await knex.raw('DROP INDEX IF EXISTS idx_customers_shop_active;');
  await knex.raw('DROP INDEX IF EXISTS idx_stock_tx_shop_product;');
  await knex.raw('DROP INDEX IF EXISTS idx_product_aliases_trgm;');
  await knex.raw('DROP INDEX IF EXISTS idx_products_name_trgm;');
  await knex.raw('DROP INDEX IF EXISTS idx_products_shop_active;');
  await knex.raw('DROP INDEX IF EXISTS idx_users_shop_phone;');
}
