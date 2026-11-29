import { Router } from 'express';
import { z } from 'zod';
import { db } from '../../db/knex.js';
import { withTransaction } from '../../db/tx.js';
import { BUSINESS_TYPES, LANGUAGES } from '../../config/constants.js';
import { getBusinessProfile } from '../../config/businessProfiles.js';
import { authMiddleware } from '../../middleware/auth.js';
import { tenantMiddleware } from '../../middleware/tenant.js';
import { requireRole } from '../../middleware/requireRole.js';
import { validate } from '../../middleware/validate.js';
import { writeAuditLog } from '../../lib/audit.js';
import { notFound } from '../../lib/errors.js';

const router = Router();
router.use(authMiddleware, tenantMiddleware, requireRole('settings:manage'));

const updateSettingsSchema = z.object({
  businessType: z.enum(BUSINESS_TYPES).optional(),
  timezone: z.string().min(2).max(60).optional(),
  defaultLanguage: z.enum(LANGUAGES).optional(),
  settings: z.record(z.any()).optional(),
});

router.get('/settings', async (req, res, next) => {
  try {
    const shop = await db('shops').where({ id: req.ctx.shopId }).first();
    if (!shop) return next(notFound('Shop not found'));
    return res.json({
      ok: true,
      data: {
        businessType: shop.business_type,
        profile: getBusinessProfile(shop.business_type),
        timezone: shop.timezone,
        defaultLanguage: shop.default_language,
        settings: shop.settings || {},
      },
    });
  } catch (err) {
    return next(err);
  }
});

router.patch('/settings', validate(updateSettingsSchema), async (req, res, next) => {
  try {
    const data = await withTransaction(async (trx) => {
      const existing = await trx('shops').where({ id: req.ctx.shopId }).first();
      if (!existing) throw notFound('Shop not found');

      const patch = { updated_at: trx.fn.now() };
      if (req.body.businessType !== undefined) patch.business_type = req.body.businessType;
      if (req.body.timezone !== undefined) patch.timezone = req.body.timezone;
      if (req.body.defaultLanguage !== undefined) patch.default_language = req.body.defaultLanguage;
      if (req.body.settings !== undefined) {
        patch.settings = { ...(existing.settings || {}), ...req.body.settings };
      }

      const [updated] = await trx('shops')
        .where({ id: req.ctx.shopId })
        .update(patch)
        .returning('*');

      await writeAuditLog(trx, req.ctx, {
        action: 'update_settings',
        entityType: 'shop',
        entityId: req.ctx.shopId,
        before: existing.settings,
        after: updated.settings,
      });

      return {
        businessType: updated.business_type,
        profile: getBusinessProfile(updated.business_type),
        timezone: updated.timezone,
        defaultLanguage: updated.default_language,
        settings: updated.settings || {},
      };
    });
    res.json({ ok: true, data });
  } catch (err) {
    next(err);
  }
});

export default router;
