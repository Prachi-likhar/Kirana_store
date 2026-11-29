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

const markAttendanceSchema = z.object({
  employeeId: z.string().uuid(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  status: z.enum(['present', 'absent', 'half_day', 'paid_leave', 'unpaid_leave']),
});

router.post(
  '/attendance',
  requireRole('employees:manage'),
  validate(markAttendanceSchema),
  async (req, res, next) => {
    try {
      const data = await service.mark(req.ctx, req.body);
      res.status(201).json({ ok: true, data });
    } catch (err) {
      next(err);
    }
  },
);

router.get('/attendance', requireRole('employees:manage'), async (req, res, next) => {
  try {
    const data = await service.listByMonth(req.ctx, {
      employeeId: req.query.employeeId,
      month: req.query.month,
    });
    res.json({ ok: true, data });
  } catch (err) {
    next(err);
  }
});

// Employee self-service: own attendance only (employeeId from JWT, never URL)
router.get('/me/attendance', requireRole('me:attendance'), async (req, res, next) => {
  try {
    if (!req.ctx.employeeId) {
      return next(new AppError('NOT_FOUND', 'No employee profile linked to user', 404));
    }
    const data = await service.listByMonth(req.ctx, {
      employeeId: req.ctx.employeeId,
      month: req.query.month,
    });
    return res.json({ ok: true, data });
  } catch (err) {
    return next(err);
  }
});

export default router;
