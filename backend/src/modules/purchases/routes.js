import { Router } from 'express';
import { z } from 'zod';
import { authMiddleware } from '../../middleware/auth.js';
import { tenantMiddleware } from '../../middleware/tenant.js';
import { requireRole } from '../../middleware/requireRole.js';
import { validate } from '../../middleware/validate.js';
import { parsePagination } from '../../lib/pagination.js';
import * as service from './service.js';

const router = Router();
router.use(authMiddleware, tenantMiddleware, requireRole('purchases:manage'));

const createPurchaseSchema = z.object({
  supplierId: z.string().uuid(),
  purchaseDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  paidPaise: z.number().int().min(0).optional().default(0),
  paymentMode: z.enum(['cash', 'upi', 'bank']).optional().default('cash'),
  lines: z
    .array(
      z.object({
        productId: z.string().uuid(),
        qty: z.union([z.string(), z.number()]),
        unitCostPaise: z.number().int().min(0),
        batchExpiry: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().nullable(),
      }),
    )
    .min(1),
});

router.get('/purchases', async (req, res, next) => {
  try {
    const pagination = parsePagination(req.query);
    const { items, total } = await service.list(req.ctx, {
      ...pagination,
      from: req.query.from,
      to: req.query.to,
    });
    res.json({
      ok: true,
      data: items,
      meta: { page: pagination.page, limit: pagination.limit, total },
    });
  } catch (err) {
    next(err);
  }
});

router.post('/purchases', validate(createPurchaseSchema), async (req, res, next) => {
  try {
    const data = await service.create(req.ctx, req.body);
    res.status(201).json({ ok: true, data });
  } catch (err) {
    next(err);
  }
});

router.get('/purchases/:id', async (req, res, next) => {
  try {
    const data = await service.getById(req.ctx, req.params.id);
    res.json({ ok: true, data });
  } catch (err) {
    next(err);
  }
});

export default router;
