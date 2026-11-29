import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import pinoHttp from 'pino-http';
import { env } from './config/env.js';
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

export function createApp() {
  const app = express();

  app.use(requestIdMiddleware);
  app.use(helmet());
  app.use(
    cors({
      origin: env.CORS_ORIGINS.split(',').map((s) => s.trim()),
      credentials: true,
    }),
  );
  app.use(express.json({ limit: '1mb' }));
  app.use(pinoHttp({ level: env.LOG_LEVEL }));
  app.use(apiRateLimiter);

  app.get('/api/v1/health', (_req, res) => {
    res.json({
      ok: true,
      data: {
        status: 'ok',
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
