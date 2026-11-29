import { Router } from 'express';
import { z } from 'zod';
import { authMiddleware } from '../../middleware/auth.js';
import { tenantMiddleware } from '../../middleware/tenant.js';
import { requireRole } from '../../middleware/requireRole.js';
import { validate } from '../../middleware/validate.js';
import * as controller from './controller.js';

const router = Router();
router.use(authMiddleware, tenantMiddleware, requireRole('products:manage'));

const createProductSchema = z.object({
  name: z.string().min(1).max(160),
  unit: z.string().min(1).max(32).optional().default('pcs'),
  sku: z.string().max(64).optional().nullable(),
  barcode: z.string().max(64).optional().nullable(),
  mrpPaise: z.number().int().min(0).optional().default(0),
  sellPricePaise: z.number().int().min(0).optional().default(0),
  costPricePaise: z.number().int().min(0).optional().default(0),
  reorderLevel: z.union([z.string(), z.number()]).optional().default(0),
  expiryTracking: z.boolean().optional().default(false),
  attributes: z.record(z.any()).optional().default({}),
});

const updateProductSchema = createProductSchema.partial().extend({
  isActive: z.boolean().optional(),
});

const aliasSchema = z.object({
  alias: z.string().min(1).max(160),
});

router.get('/products/search', controller.search);
router.get('/products', controller.list);
router.post('/products', validate(createProductSchema), controller.create);
router.get('/products/:id', controller.getById);
router.patch('/products/:id', validate(updateProductSchema), controller.update);
router.delete('/products/:id', controller.remove);
router.post('/products/:id/aliases', validate(aliasSchema), controller.addAlias);

export default router;
