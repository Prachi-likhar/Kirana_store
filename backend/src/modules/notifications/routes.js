import { Router } from 'express';
import { z } from 'zod';
import { db } from '../../db/knex.js';
import { scoped } from '../../db/tx.js';
import { authMiddleware } from '../../middleware/auth.js';
import { tenantMiddleware } from '../../middleware/tenant.js';
import { requireRole } from '../../middleware/requireRole.js';
import { validate } from '../../middleware/validate.js';
import { notFound } from '../../lib/errors.js';

const router = Router();
router.use(authMiddleware, tenantMiddleware, requireRole('notifications:manage'));

const prefSchema = z.object({
  preferences: z.array(
    z.object({
      type: z.string().min(1),
      enabled: z.boolean(),
      channel: z.enum(['in_app', 'push', 'whatsapp']).default('in_app'),
    }),
  ),
});

router.get('/notifications', async (req, res, next) => {
  try {
    const rows = await scoped(db, 'notifications', req.ctx)
      .where((b) => b.whereNull('user_id').orWhere({ user_id: req.ctx.userId }))
      .orderBy('created_at', 'desc')
      .limit(50);

    res.json({
      ok: true,
      data: rows.map((r) => ({
        id: r.id,
        type: r.type,
        titleKey: r.title_key,
        payload: r.payload,
        readAt: r.read_at,
        createdAt: r.created_at,
      })),
    });
  } catch (err) {
    next(err);
  }
});

router.patch('/notifications/:id/read', async (req, res, next) => {
  try {
    const [updated] = await scoped(db, 'notifications', req.ctx)
      .where({ id: req.params.id })
      .update({ read_at: db.fn.now() })
      .returning('*');
    if (!updated) return next(notFound('Notification not found'));
    return res.json({ ok: true, data: { id: updated.id, readAt: updated.read_at } });
  } catch (err) {
    return next(err);
  }
});

router.get('/notifications/preferences', async (req, res, next) => {
  try {
    const rows = await db('notification_preferences').where({ user_id: req.ctx.userId });
    res.json({ ok: true, data: rows });
  } catch (err) {
    next(err);
  }
});

router.put('/notifications/preferences', validate(prefSchema), async (req, res, next) => {
  try {
    for (const p of req.body.preferences) {
      await db('notification_preferences')
        .insert({
          user_id: req.ctx.userId,
          type: p.type,
          enabled: p.enabled,
          channel: p.channel,
        })
        .onConflict(['user_id', 'type', 'channel'])
        .merge({ enabled: p.enabled });
    }
    const rows = await db('notification_preferences').where({ user_id: req.ctx.userId });
    res.json({ ok: true, data: rows });
  } catch (err) {
    next(err);
  }
});

export default router;
