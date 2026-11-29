import { Router } from 'express';
import { z } from 'zod';
import { authMiddleware } from '../../middleware/auth.js';
import { tenantMiddleware } from '../../middleware/tenant.js';
import { requireRole } from '../../middleware/requireRole.js';
import { validate } from '../../middleware/validate.js';
import { parsePagination } from '../../lib/pagination.js';
import * as service from './service.js';

const router = Router();
router.use(authMiddleware, tenantMiddleware, requireRole('suppliers:manage'));

const createSupplierSchema = z.object({
  name: z.string().min(1).max(160),
  phone: z.string().regex(/^\d{10}$/).optional().nullable(),
  gstin: z.string().max(20).optional().nullable(),
});

const paymentSchema = z.object({
  amountPaise: z.number().int().positive(),
  mode: z.enum(['cash', 'upi', 'bank']).optional().default('cash'),
  paidOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  note: z.string().max(300).optional(),
});

router.get('/suppliers', async (req, res, next) => {
  try {
    const pagination = parsePagination(req.query);
    const { items, total } = await service.list(req.ctx, pagination);
    res.json({
      ok: true,
      data: items,
      meta: { page: pagination.page, limit: pagination.limit, total },
    });
  } catch (err) {
    next(err);
  }
});

router.post('/suppliers', validate(createSupplierSchema), async (req, res, next) => {
  try {
    const data = await service.create(req.ctx, req.body);
    res.status(201).json({ ok: true, data });
  } catch (err) {
    next(err);
  }
});

router.get('/suppliers/:id/ledger', async (req, res, next) => {
  try {
    const pagination = parsePagination(req.query);
    const { items, total } = await service.getLedger(req.ctx, req.params.id, {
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

router.post('/suppliers/:id/payments', validate(paymentSchema), async (req, res, next) => {
  try {
    const data = await service.recordPayment(req.ctx, req.params.id, req.body);
    res.status(201).json({ ok: true, data });
  } catch (err) {
    next(err);
  }
});

export default router;
