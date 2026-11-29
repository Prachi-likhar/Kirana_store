import { Router } from 'express';
import { z } from 'zod';
import { authMiddleware } from '../../middleware/auth.js';
import { tenantMiddleware } from '../../middleware/tenant.js';
import { requireRole } from '../../middleware/requireRole.js';
import { validate } from '../../middleware/validate.js';
import { parsePagination } from '../../lib/pagination.js';
import * as service from './service.js';

const router = Router();
router.use(authMiddleware, tenantMiddleware, requireRole('employees:manage'));

const createEmployeeSchema = z.object({
  name: z.string().min(1).max(160),
  phone: z.string().regex(/^\d{10}$/),
  pin: z.string().regex(/^\d{4,6}$/).optional(),
  joinedOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

const updateEmployeeSchema = z.object({
  name: z.string().min(1).max(160).optional(),
  phone: z.string().regex(/^\d{10}$/).optional(),
  isActive: z.boolean().optional(),
});

const salaryStructureSchema = z.object({
  wageType: z.enum(['monthly', 'daily']),
  basePaise: z.number().int().min(0),
  paidLeavePerMonth: z.number().int().min(0).max(31).optional().default(2),
  deductionRules: z.record(z.any()).optional().default({}),
  bonusRules: z.record(z.any()).optional().default({}),
  effectiveFrom: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

router.get('/employees', async (req, res, next) => {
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

router.post('/employees', validate(createEmployeeSchema), async (req, res, next) => {
  try {
    const data = await service.create(req.ctx, req.body);
    res.status(201).json({ ok: true, data });
  } catch (err) {
    next(err);
  }
});

router.get('/employees/:id', async (req, res, next) => {
  try {
    const data = await service.getById(req.ctx, req.params.id);
    res.json({ ok: true, data });
  } catch (err) {
    next(err);
  }
});

router.patch('/employees/:id', validate(updateEmployeeSchema), async (req, res, next) => {
  try {
    const data = await service.update(req.ctx, req.params.id, req.body);
    res.json({ ok: true, data });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/employees/:id/salary-structure',
  validate(salaryStructureSchema),
  async (req, res, next) => {
    try {
      const data = await service.setSalaryStructure(req.ctx, req.params.id, req.body);
      res.status(201).json({ ok: true, data });
    } catch (err) {
      next(err);
    }
  },
);

export default router;
