import 'dotenv/config';
import pg from 'pg';

const dbUrl = process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/sme_store';
const parsed = new URL(dbUrl);
const targetDb = parsed.pathname.replace(/^\//, '');
parsed.pathname = '/postgres';

const client = new pg.Client({ connectionString: parsed.toString() });

try {
  await client.connect();
  const res = await client.query('SELECT 1 FROM pg_database WHERE datname = $1', [targetDb]);
  if (res.rowCount === 0) {
    await client.query(`CREATE DATABASE "${targetDb.replace(/"/g, '""')}"`);
    console.warn(`Created database "${targetDb}".`);
  } else {
    console.warn(`Database "${targetDb}" already exists.`);
  }
} finally {
  await client.end();
}
