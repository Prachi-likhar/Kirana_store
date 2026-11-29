import { Router } from 'express';
import { authMiddleware } from '../../middleware/auth.js';
import { tenantMiddleware } from '../../middleware/tenant.js';
import { requireRole } from '../../middleware/requireRole.js';
import * as service from './service.js';

const router = Router();
router.use(authMiddleware, tenantMiddleware, requireRole('finance:read'));

router.get('/finance/summary', async (req, res, next) => {
  try {
    const data = await service.getSummary(req.ctx, { from: req.query.from, to: req.query.to });
    res.json({ ok: true, data });
  } catch (err) {
    next(err);
  }
});

router.get('/finance/pnl', async (req, res, next) => {
  try {
    const data = await service.getPnl(req.ctx, { from: req.query.from, to: req.query.to });
    res.json({ ok: true, data });
  } catch (err) {
    next(err);
  }
});

router.get('/finance/receivables', async (req, res, next) => {
  try {
    const data = await service.getReceivables(req.ctx);
    res.json({ ok: true, data });
  } catch (err) {
    next(err);
  }
});

router.get('/finance/payables', async (req, res, next) => {
  try {
    const data = await service.getPayables(req.ctx);
    res.json({ ok: true, data });
  } catch (err) {
    next(err);
  }
});

router.get('/finance/cashflow', async (req, res, next) => {
  try {
    const data = await service.getCashflow(req.ctx, { from: req.query.from, to: req.query.to });
    res.json({ ok: true, data });
  } catch (err) {
    next(err);
  }
});

export default router;
