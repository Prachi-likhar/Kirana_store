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

const payrollCalcSchema = z.object({
  employeeId: z.string().uuid(),
  periodMonth: z.string().regex(/^\d{4}-\d{2}(-\d{2})?$/),
  recoverAdvancePaise: z.number().int().min(0).optional().default(0),
  bonusPaise: z.number().int().min(0).optional().default(0),
});

const payrollPaySchema = payrollCalcSchema.extend({
  mode: z.enum(['cash', 'upi', 'bank']).optional().default('cash'),
  paidOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

const advanceSchema = z.object({
  employeeId: z.string().uuid(),
  amountPaise: z.number().int().positive(),
  givenOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  note: z.string().max(300).optional(),
});

router.post(
  '/payroll/calculate',
  requireRole('payroll:manage'),
  validate(payrollCalcSchema),
  async (req, res, next) => {
    try {
      const data = await service.calculate(req.ctx, req.body);
      res.json({ ok: true, data });
    } catch (err) {
      next(err);
    }
  },
);

router.post(
  '/payroll/pay',
  requireRole('payroll:manage'),
  validate(payrollPaySchema),
  async (req, res, next) => {
    try {
      const data = await service.pay(req.ctx, req.body);
      res.status(201).json({ ok: true, data });
    } catch (err) {
      next(err);
    }
  },
);

router.post(
  '/salary-advances',
  requireRole('payroll:manage'),
  validate(advanceSchema),
  async (req, res, next) => {
    try {
      const data = await service.recordAdvance(req.ctx, req.body);
      res.status(201).json({ ok: true, data });
    } catch (err) {
      next(err);
    }
  },
);

// Employee self-service
router.get('/me/salary', requireRole('me:salary'), async (req, res, next) => {
  try {
    if (!req.ctx.employeeId) return next(new AppError('NOT_FOUND', 'No employee profile', 404));
    const data = await service.getMySalary(req.ctx, req.ctx.employeeId);
    return res.json({ ok: true, data });
  } catch (err) {
    return next(err);
  }
});

router.get('/me/advances', requireRole('me:salary'), async (req, res, next) => {
  try {
    if (!req.ctx.employeeId) return next(new AppError('NOT_FOUND', 'No employee profile', 404));
    const data = await service.getMyAdvances(req.ctx, req.ctx.employeeId);
    return res.json({ ok: true, data });
  } catch (err) {
    return next(err);
  }
});

router.get('/me/deductions', requireRole('me:salary'), async (req, res, next) => {
  try {
    if (!req.ctx.employeeId) return next(new AppError('NOT_FOUND', 'No employee profile', 404));
    const salaries = await service.getMySalary(req.ctx, req.ctx.employeeId);
    const data = salaries.map((s) => ({
      periodMonth: s.periodMonth,
      deductionsPaise: s.deductionsPaise,
      advancesRecoveredPaise: s.advancesRecoveredPaise,
      deductions: s.breakdown?.deductions || [],
    }));
    return res.json({ ok: true, data });
  } catch (err) {
    return next(err);
  }
});

export default router;
