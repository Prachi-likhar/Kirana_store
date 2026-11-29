import { env } from '../config/env.js';
import { AppError } from '../lib/errors.js';

/**
 * Builds req.ctx strictly from verified JWT claims.
 * NEVER reads shopId or employeeId from body, query, or URL params.
 */
export function tenantMiddleware(req, _res, next) {
  if (!req.user || !req.user.shopId || !req.user.sub) {
    return next(new AppError('UNAUTHENTICATED', 'Missing tenant claims in token', 401));
  }

  req.ctx = {
    shopId: req.user.shopId,
    userId: req.user.sub,
    role: req.user.role,
    employeeId: req.user.employeeId || null,
    tz: env.DEFAULT_TIMEZONE,
  };

  return next();
}
