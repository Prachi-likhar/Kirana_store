import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import pinoHttp from 'pino-http';
import { env } from './config/env.js';
import { db } from './db/knex.js';
import { requestIdMiddleware } from './middleware/requestId.js';
import { apiRateLimiter } from './middleware/rateLimit.js';
import { errorHandler } from './middleware/errorHandler.js';
import authRoutes from './modules/auth/routes.js';
import productRoutes from './modules/products/routes.js';
import stockRoutes from './modules/stock/routes.js';
import customerRoutes from './modules/customers/routes.js';
import khataRoutes from './modules/khata/routes.js';
import supplierRoutes from './modules/suppliers/routes.js';
import purchaseRoutes from './modules/purchases/routes.js';
import saleRoutes from './modules/sales/routes.js';
import expenseRoutes from './modules/expenses/routes.js';
import employeeRoutes from './modules/employees/routes.js';
import attendanceRoutes from './modules/attendance/routes.js';
import leaveRoutes from './modules/leave/routes.js';
import payrollRoutes from './modules/payroll/routes.js';
import financeRoutes from './modules/finance/routes.js';
import insightRoutes from './modules/insights/routes.js';
import settingRoutes from './modules/settings/routes.js';
import notificationRoutes from './modules/notifications/routes.js';
import voiceRoutes from './modules/voice/routes.js';

export function createApp() {
  const app = express();
  app.set('trust proxy', 1);

  app.use(requestIdMiddleware);
  app.use(helmet());
  app.use(
    cors({
      origin: env.CORS_ORIGINS.split(',').map((s) => s.trim().replace(/\/+$/, '')),
      credentials: true,
    }),
  );
  app.use(express.json({ limit: '1mb' }));
  app.use(pinoHttp({ level: env.LOG_LEVEL }));
  app.use(apiRateLimiter);

  app.get('/api/v1/health', async (_req, res) => {
    let dbStatus = 'ok';
    try {
      await db.raw('SELECT 1');
    } catch (err) {
      dbStatus = err.message;
    }
    res.json({
      ok: true,
      data: {
        status: 'ok',
        db: dbStatus,
        llmConfigured: Boolean(env.GEMINI_API_KEY || env.ANTHROPIC_API_KEY),
        geminiModel: env.GEMINI_MODEL,
        timestamp: new Date().toISOString(),
      },
    });
  });

  app.use('/api/v1', authRoutes);
  app.use('/api/v1', productRoutes);
  app.use('/api/v1', stockRoutes);
  app.use('/api/v1', customerRoutes);
  app.use('/api/v1', khataRoutes);
  app.use('/api/v1', supplierRoutes);
  app.use('/api/v1', purchaseRoutes);
  app.use('/api/v1', saleRoutes);
  app.use('/api/v1', expenseRoutes);
  app.use('/api/v1', employeeRoutes);
  app.use('/api/v1', attendanceRoutes);
  app.use('/api/v1', leaveRoutes);
  app.use('/api/v1', payrollRoutes);
  app.use('/api/v1', financeRoutes);
  app.use('/api/v1', insightRoutes);
  app.use('/api/v1', settingRoutes);
  app.use('/api/v1', notificationRoutes);
  app.use('/api/v1', voiceRoutes);

  app.use((_req, res) => {
    res.status(404).json({
      ok: false,
      error: {
        code: 'NOT_FOUND',
        message: 'Route not found',
        i18nKey: 'errors.not_found',
        details: {},
      },
    });
  });

  app.use(errorHandler);
  return app;
}
