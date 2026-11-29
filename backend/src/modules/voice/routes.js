import { Router } from 'express';
import multer from 'multer';
import { z } from 'zod';
import { authMiddleware } from '../../middleware/auth.js';
import { tenantMiddleware } from '../../middleware/tenant.js';
import { validate } from '../../middleware/validate.js';
import { AppError } from '../../lib/errors.js';
import { transcribeAudio } from './providers/speech/index.js';
import { interpretCommand } from './interpreter.js';
import { confirmCommand, cancelCommand, undoCommand } from './executor.js';

const router = Router();
router.use(authMiddleware, tenantMiddleware);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
});

const interpretSchema = z.object({
  transcript: z.string().min(1).max(1000),
  idempotencyKey: z.string().uuid(),
  locale: z.string().optional().default('hi'),
  force: z.boolean().optional().default(false),
});

const confirmSchema = z.object({
  overrides: z.record(z.any()).optional().default({}),
  locale: z.string().optional().default('hi'),
});

router.post('/voice/transcribe', upload.single('audio'), async (req, res, next) => {
  try {
    if (!req.file || !req.file.buffer) {
      return next(new AppError('VALIDATION_FAILED', 'Audio file is required', 400));
    }
    const result = await transcribeAudio(req.file.buffer, {
      mime: req.file.mimetype,
      languageHint: req.body?.languageHint || 'hi',
    });
    return res.json({ ok: true, data: result });
  } catch (err) {
    return next(err);
  }
});

router.post('/voice/interpret', validate(interpretSchema), async (req, res, next) => {
  try {
    const data = await interpretCommand(req.ctx, req.body);
    res.json({ ok: true, data });
  } catch (err) {
    next(err);
  }
});

router.post('/voice/:id/confirm', validate(confirmSchema), async (req, res, next) => {
  try {
    const data = await confirmCommand(req.ctx, req.params.id, req.body.overrides, req.body.locale);
    res.json({ ok: true, data });
  } catch (err) {
    next(err);
  }
});

router.post('/voice/:id/cancel', async (req, res, next) => {
  try {
    const data = await cancelCommand(req.ctx, req.params.id, req.body?.locale || 'hi');
    res.json({ ok: true, data });
  } catch (err) {
    next(err);
  }
});

router.post('/voice/:id/undo', async (req, res, next) => {
  try {
    const data = await undoCommand(req.ctx, req.params.id, req.body?.locale || 'hi');
    res.json({ ok: true, data });
  } catch (err) {
    next(err);
  }
});

export default router;
