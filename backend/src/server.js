import { env } from './config/env.js';
import { createApp } from './app.js';
import { closeDb } from './db/knex.js';

const app = createApp();

const server = app.listen(env.PORT, () => {
  console.warn(`SME Voice Backend listening on port ${env.PORT} (${env.NODE_ENV})`);
});

async function shutdown(signal) {
  console.warn(`Received ${signal}, shutting down gracefully...`);
  server.close(async () => {
    await closeDb();
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
