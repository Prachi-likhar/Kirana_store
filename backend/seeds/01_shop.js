import bcrypt from 'bcryptjs';
import { normalizeText } from '../src/lib/text.js';

export async function seed(knex) {
  const existingShop = await knex('shops').where({ name: 'Sharma General & Kirana Store' }).first();
  if (existingShop) return;

  const pinHash = await bcrypt.hash('1234', 10);

  const [shop] = await knex('shops')
    .insert({
      name: 'Sharma General & Kirana Store',
      business_type: 'kirana',
      timezone: 'Asia/Kolkata',
      default_language: 'hi',
      settings: JSON.stringify({
        payrollPolicy: { monthlyDivisor: 30, halfDayFactor: 0.5 },
        alertThresholds: { lowStockDays: 7, overdueUdharDays: 14 },
      }),
    })
    .returning('*');

  const [owner] = await knex('users')
    .insert({
      shop_id: shop.id,
      name: 'Rajesh Sharma',
      phone: '9876543210',
      pin_hash: pinHash,
      role: 'owner',
    })
    .returning('*');

  await knex('shops').where({ id: shop.id }).update({ owner_user_id: owner.id });

  const [emp1User] = await knex('users')
    .insert({
      shop_id: shop.id,
      name: 'Suresh Kumar',
      phone: '9876500001',
      pin_hash: pinHash,
      role: 'employee',
    })
    .returning('*');

  const [emp1] = await knex('employees')
    .insert({
      shop_id: shop.id,
      user_id: emp1User.id,
      name: 'Suresh Kumar',
      phone: '9876500001',
    })
    .returning('*');

  await knex('salary_structures').insert({
    shop_id: shop.id,
    employee_id: emp1.id,
    wage_type: 'monthly',
    base_paise: 1200000,
    paid_leave_per_month: 2,
  });

  await knex('salary_advances').insert({
    shop_id: shop.id,
    employee_id: emp1.id,
    amount_paise: 200000,
    note: 'Festival advance',
  });

  // Two customers named Ramesh with distinct last-4 phone digits
  const [ramesh1, ramesh2] = await knex('customers')
    .insert([
      {
        shop_id: shop.id,
        name: 'Ramesh Verma',
        name_normalized: normalizeText('Ramesh Verma'),
        phone: '9811111234',
        credit_limit_paise: 500000,
      },
      {
        shop_id: shop.id,
        name: 'Ramesh Gupta',
        name_normalized: normalizeText('Ramesh Gupta'),
        phone: '9822225678',
        credit_limit_paise: 300000,
      },
    ])
    .returning('*');

  await knex('suppliers').insert([
    { shop_id: shop.id, name: 'Metro Wholesale', name_normalized: normalizeText('Metro Wholesale'), phone: '9900001111' },
    { shop_id: shop.id, name: 'Patel Distributors', name_normalized: normalizeText('Patel Distributors'), phone: '9900002222' },
  ]);

  const catalog = [
    ['Aashirvaad Atta', 'kg', 5500, 5000, 4200, 10, ['atta', 'आटा']],
    ['Basmati Chawal', 'kg', 12000, 11000, 9000, 15, ['chawal', 'चावल', 'rice']],
    ['Toor Dal', 'kg', 16000, 15000, 13000, 10, ['dal', 'दाल']],
    ['Sugar (Chini)', 'kg', 4800, 4500, 4000, 20, ['chini', 'चीनी', 'sugar']],
    ['Mustard Oil', 'litre', 18000, 17000, 15000, 10, ['tel', 'तेल', 'oil']],
    ['Tata Salt', 'packet', 2800, 2800, 2200, 25, ['namak', 'नमक', 'salt']],
    ['Maggi Noodles', 'packet', 1400, 1400, 1150, 30, ['maggi', 'मैगी']],
    ['Tata Tea Gold', 'packet', 15000, 14500, 12500, 10, ['chai patti', 'चाय']],
    ['Parle-G Biscuit', 'packet', 1000, 1000, 800, 40, ['biscuit', 'बिस्किट']],
    ['Dettol Soap', 'pcs', 4000, 3800, 3100, 15, ['sabun', 'साबुन']],
  ];

  for (const [name, unit, mrp, sell, cost, reorder, aliases] of catalog) {
    const [prod] = await knex('products')
      .insert({
        shop_id: shop.id,
        name,
        name_normalized: normalizeText(name),
        unit,
        mrp_paise: mrp,
        sell_price_paise: sell,
        cost_price_paise: cost,
        reorder_level: reorder,
      })
      .returning('*');

    for (const a of aliases) {
      await knex('product_aliases').insert({
        shop_id: shop.id,
        product_id: prod.id,
        alias: a,
        alias_normalized: normalizeText(a),
      });
    }

    await knex('stock_transactions').insert({
      shop_id: shop.id,
      product_id: prod.id,
      type: 'in',
      qty: '50.000',
      unit_cost_paise: cost,
      ref_type: 'seed',
      created_by: owner.id,
    });
  }

  await knex('customer_ledger').insert([
    { shop_id: shop.id, customer_id: ramesh1.id, entry_type: 'credit_sale', amount_paise: 125000, note: 'Initial credit' },
    { shop_id: shop.id, customer_id: ramesh2.id, entry_type: 'credit_sale', amount_paise: 45000, note: 'Initial credit' },
  ]);

  if (process.env.NODE_ENV !== 'production') {
    console.warn('[SEED] Owner login: 9876543210 / PIN 1234 | Employee login: 9876500001 / PIN 1234');
  }
}
