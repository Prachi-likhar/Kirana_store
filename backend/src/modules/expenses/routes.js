import { Router } from 'express';
import { z } from 'zod';
import { authMiddleware } from '../../middleware/auth.js';
import { tenantMiddleware } from '../../middleware/tenant.js';
import { requireRole } from '../../middleware/requireRole.js';
import { validate } from '../../middleware/validate.js';
import { parsePagination } from '../../lib/pagination.js';
import * as service from './service.js';

const router = Router();
router.use(authMiddleware, tenantMiddleware, requireRole('expenses:manage'));

const createExpenseSchema = z.object({
  category: z.string().min(1).max(80),
  amountPaise: z.number().int().positive(),
  expenseDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  paidMode: z.enum(['cash', 'upi', 'bank']).optional().default('cash'),
  note: z.string().max(300).optional(),
});

router.get('/expenses', async (req, res, next) => {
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

router.post('/expenses', validate(createExpenseSchema), async (req, res, next) => {
  try {
    const data = await service.create(req.ctx, req.body);
    res.status(201).json({ ok: true, data });
  } catch (err) {
    next(err);
  }
});

export default router;
