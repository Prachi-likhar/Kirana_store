import { Router } from 'express';
import { z } from 'zod';
import { authMiddleware } from '../../middleware/auth.js';
import { tenantMiddleware } from '../../middleware/tenant.js';
import { requireRole } from '../../middleware/requireRole.js';
import { validate } from '../../middleware/validate.js';
import * as controller from './controller.js';

const router = Router();
router.use(authMiddleware, tenantMiddleware, requireRole('stock:manage'));

const stockInSchema = z.object({
  productId: z.string().uuid(),
  qty: z.union([z.string(), z.number()]),
  unitCostPaise: z.number().int().min(0).optional(),
  batchExpiry: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().nullable(),
  note: z.string().max(300).optional(),
});

const stockAdjustSchema = z.object({
  productId: z.string().uuid(),
  qtyDelta: z.union([z.string(), z.number()]),
  note: z.string().max(300).optional(),
});

router.post('/stock/in', validate(stockInSchema), controller.stockIn);
router.post('/stock/adjust', validate(stockAdjustSchema), controller.adjust);
router.get('/stock/transactions', controller.listTransactions);
router.get('/stock/low', controller.listLow);

export default router;
