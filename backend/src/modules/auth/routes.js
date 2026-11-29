import { Router } from 'express';
import { z } from 'zod';
import { BUSINESS_TYPES, LANGUAGES } from '../../config/constants.js';
import { validate } from '../../middleware/validate.js';
import { authMiddleware } from '../../middleware/auth.js';
import { tenantMiddleware } from '../../middleware/tenant.js';
import { requireRole } from '../../middleware/requireRole.js';
import * as controller from './controller.js';

const router = Router();

const registerShopSchema = z.object({
  shopName: z.string().min(2).max(120),
  ownerName: z.string().min(2).max(120),
  phone: z.string().regex(/^\d{10}$/, 'Phone must be 10 digits'),
  pin: z.string().regex(/^\d{4,6}$/, 'PIN must be 4 to 6 digits'),
  businessType: z.enum(BUSINESS_TYPES).optional().default('general'),
  language: z.enum(LANGUAGES).optional().default('hi'),
});

const loginSchema = z.object({
  phone: z.string().regex(/^\d{10}$/, 'Phone must be 10 digits'),
  pin: z.string().regex(/^\d{4,6}$/, 'PIN must be 4 to 6 digits'),
});

const refreshSchema = z.object({
  refreshToken: z.string().min(10),
});

const languageSchema = z.object({
  language: z.enum(LANGUAGES),
});

router.post('/auth/register-shop', validate(registerShopSchema), controller.registerShop);
router.post('/auth/login', validate(loginSchema), controller.login);
router.post('/auth/refresh', validate(refreshSchema), controller.refresh);
router.post('/auth/logout', validate(refreshSchema), controller.logout);

router.get('/me', authMiddleware, tenantMiddleware, requireRole('me:read'), controller.getMe);
router.patch(
  '/me/language',
  authMiddleware,
  tenantMiddleware,
  requireRole('me:language'),
  validate(languageSchema),
  controller.updateMyLanguage,
);

export default router;
