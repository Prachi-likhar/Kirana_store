import knex from 'knex';
import knexConfig from '../../knexfile.js';
import { env } from '../config/env.js';

const config = knexConfig[env.NODE_ENV] || knexConfig.development;

export const db = knex(config);

export async function closeDb() {
  await db.destroy();
}
