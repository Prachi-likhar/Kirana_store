import { Router } from 'express';
import { authMiddleware } from '../../middleware/auth.js';
import { tenantMiddleware } from '../../middleware/tenant.js';
import { requireRole } from '../../middleware/requireRole.js';
import * as service from './service.js';

const router = Router();
router.use(authMiddleware, tenantMiddleware, requireRole('insights:read'));

router.get('/insights/reorder', async (req, res, next) => {
  try {
    const data = await service.getReorderSuggestions(req.ctx);
    res.json({ ok: true, data });
  } catch (err) {
    next(err);
  }
});

router.get('/insights/movers', async (req, res, next) => {
  try {
    const data = await service.getMovers(req.ctx);
    res.json({ ok: true, data });
  } catch (err) {
    next(err);
  }
});

router.get('/insights/forecast', async (req, res, next) => {
  try {
    const data = await service.getForecast(req.ctx);
    res.json({ ok: true, data });
  } catch (err) {
    next(err);
  }
});

export default router;
