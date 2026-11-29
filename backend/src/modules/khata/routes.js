import { Router } from 'express';
import { z } from 'zod';
import { authMiddleware } from '../../middleware/auth.js';
import { tenantMiddleware } from '../../middleware/tenant.js';
import { requireRole } from '../../middleware/requireRole.js';
import { validate } from '../../middleware/validate.js';
import * as service from './service.js';

const router = Router();
router.use(authMiddleware, tenantMiddleware, requireRole('khata:manage'));

const creditSchema = z.object({
  customerId: z.string().uuid(),
  amountPaise: z.number().int().positive(),
  entryDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  note: z.string().max(300).optional(),
});

const paymentSchema = z.object({
  customerId: z.string().uuid(),
  amountPaise: z.number().int().positive(),
  mode: z.enum(['cash', 'upi', 'bank']).optional().default('cash'),
  paidOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  note: z.string().max(300).optional(),
});

router.post('/khata/credit', validate(creditSchema), async (req, res, next) => {
  try {
    const data = await service.recordCredit(req.ctx, req.body);
    res.status(201).json({ ok: true, data });
  } catch (err) {
    next(err);
  }
});

router.post('/khata/payment', validate(paymentSchema), async (req, res, next) => {
  try {
    const data = await service.recordPayment(req.ctx, req.body);
    res.status(201).json({ ok: true, data });
  } catch (err) {
    next(err);
  }
});

router.get('/khata/overdue', async (req, res, next) => {
  try {
    const data = await service.listOverdue(req.ctx);
    res.json({ ok: true, data });
  } catch (err) {
    next(err);
  }
});

export default router;
