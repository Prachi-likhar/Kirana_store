import 'dotenv/config';

const dbUrl = process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/sme_store';
const isLocalDb = dbUrl.includes('localhost') || dbUrl.includes('127.0.0.1');

export default {
  development: {
    client: 'pg',
    connection: dbUrl,
    migrations: {
      directory: './migrations',
      tableName: 'knex_migrations',
    },
    seeds: {
      directory: './seeds',
    },
  },
  test: {
    client: 'pg',
    connection: process.env.TEST_DATABASE_URL || dbUrl,
    migrations: {
      directory: './migrations',
      tableName: 'knex_migrations',
    },
    seeds: {
      directory: './seeds',
    },
  },
  production: {
    client: 'pg',
    connection: isLocalDb
      ? dbUrl
      : {
          connectionString: dbUrl,
          ssl: { rejectUnauthorized: false },
        },
    pool: { min: 2, max: 10 },
    migrations: {
      directory: './migrations',
      tableName: 'knex_migrations',
    },
    seeds: {
      directory: './seeds',
    },
  },
};
