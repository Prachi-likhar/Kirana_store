import { ZodError } from 'zod';
import { AppError } from '../lib/errors.js';

export function errorHandler(err, req, res, _next) {
  if (err instanceof ZodError) {
    return res.status(400).json({
      ok: false,
      error: {
        code: 'VALIDATION_FAILED',
        message: 'Validation failed',
        i18nKey: 'errors.validation_failed',
        details: { issues: err.issues },
      },
    });
  }

  if (err instanceof AppError) {
    return res.status(err.status).json({
      ok: false,
      error: {
        code: err.code,
        message: err.message,
        i18nKey: err.i18nKey || `errors.${err.code.toLowerCase()}`,
        details: err.details || {},
      },
    });
  }

  req.log?.error({ err, requestId: req.id }, 'Unhandled server error');
  return res.status(500).json({
    ok: false,
    error: {
      code: 'INTERNAL',
      message: err?.message || 'Internal server error',
      i18nKey: 'errors.internal',
      details: {},
    },
  });
}
