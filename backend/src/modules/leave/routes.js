import { Router } from 'express';
import { z } from 'zod';
import { authMiddleware } from '../../middleware/auth.js';
import { tenantMiddleware } from '../../middleware/tenant.js';
import { requireRole } from '../../middleware/requireRole.js';
import { validate } from '../../middleware/validate.js';
import { AppError } from '../../lib/errors.js';
import * as service from './service.js';

const router = Router();
router.use(authMiddleware, tenantMiddleware);

const createLeaveSchema = z.object({
  fromDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  toDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  reason: z.string().max(300).optional(),
});

const decideLeaveSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(['approved', 'rejected']),
});

router.get('/leave-requests', requireRole('employees:manage'), async (req, res, next) => {
  try {
    const data = await service.listRequests(req.ctx, {
      employeeId: req.query.employeeId,
      status: req.query.status,
    });
    res.json({ ok: true, data });
  } catch (err) {
    next(err);
  }
});

router.patch(
  '/leave-requests',
  requireRole('employees:manage'),
  validate(decideLeaveSchema),
  async (req, res, next) => {
    try {
      const data = await service.decideRequest(req.ctx, req.body.id, { status: req.body.status });
      res.json({ ok: true, data });
    } catch (err) {
      next(err);
    }
  },
);

// Employee self-service
router.get('/me/leave-requests', requireRole('me:leave'), async (req, res, next) => {
  try {
    if (!req.ctx.employeeId) return next(new AppError('NOT_FOUND', 'No employee profile', 404));
    const data = await service.listRequests(req.ctx, { employeeId: req.ctx.employeeId });
    return res.json({ ok: true, data });
  } catch (err) {
    return next(err);
  }
});

router.post(
  '/me/leave-requests',
  requireRole('me:leave'),
  validate(createLeaveSchema),
  async (req, res, next) => {
    try {
      if (!req.ctx.employeeId) return next(new AppError('NOT_FOUND', 'No employee profile', 404));
      const data = await service.createRequest(req.ctx, req.ctx.employeeId, req.body);
      return res.status(201).json({ ok: true, data });
    } catch (err) {
      return next(err);
    }
  },
);

router.get('/me/leave-balance', requireRole('me:leave'), async (req, res, next) => {
  try {
    if (!req.ctx.employeeId) return next(new AppError('NOT_FOUND', 'No employee profile', 404));
    const year = Number.parseInt(req.query.year, 10) || new Date().getFullYear();
    const data = await service.getLeaveBalance(req.ctx, req.ctx.employeeId, year);
    return res.json({ ok: true, data });
  } catch (err) {
    return next(err);
  }
});

export default router;
