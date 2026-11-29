import { env } from './config/env.js';
import { createApp } from './app.js';
import { closeDb } from './db/knex.js';
import { runAlertsCheck } from './jobs/alertsJob.js';

const app = createApp();
const ALERTS_INTERVAL_MS = 60 * 60 * 1000;

const server = app.listen(env.PORT, () => {
  console.warn(`SME Voice Backend listening on port ${env.PORT} (${env.NODE_ENV})`);
});

const alertsTimer = setInterval(() => {
  runAlertsCheck().catch((err) => {
    console.error('Hourly alertsJob error:', err);
  });
}, ALERTS_INTERVAL_MS);

async function shutdown(signal) {
  console.warn(`Received ${signal}, shutting down gracefully...`);
  clearInterval(alertsTimer);
  server.close(async () => {
    await closeDb();
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
