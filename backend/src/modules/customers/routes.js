import { Router } from 'express';
import { z } from 'zod';
import { authMiddleware } from '../../middleware/auth.js';
import { tenantMiddleware } from '../../middleware/tenant.js';
import { requireRole } from '../../middleware/requireRole.js';
import { validate } from '../../middleware/validate.js';
import * as controller from './controller.js';

const router = Router();
router.use(authMiddleware, tenantMiddleware, requireRole('customers:manage'));

const createCustomerSchema = z.object({
  name: z.string().min(1).max(160),
  phone: z.string().regex(/^\d{10}$/).optional().nullable(),
  creditLimitPaise: z.number().int().min(0).optional().default(0),
});

const updateCustomerSchema = createCustomerSchema.partial().extend({
  isActive: z.boolean().optional(),
});

router.get('/customers', controller.list);
router.post('/customers', validate(createCustomerSchema), controller.create);
router.get('/customers/:id', controller.getById);
router.patch('/customers/:id', validate(updateCustomerSchema), controller.update);
router.get('/customers/:id/ledger', controller.getLedger);

export default router;
