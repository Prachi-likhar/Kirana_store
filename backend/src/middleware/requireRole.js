import { PERMISSIONS } from '../modules/auth/permissions.js';
import { AppError } from '../lib/errors.js';

/**
 * Enforces role access from the single permissions matrix.
 * An employee hitting an owner-only route gets FORBIDDEN_ROLE with NO data in details.
 */
export function requireRole(permissionKeyOrRoles) {
  const allowed = Array.isArray(permissionKeyOrRoles)
    ? permissionKeyOrRoles
    : PERMISSIONS[permissionKeyOrRoles];

  return (req, _res, next) => {
    if (!req.ctx || !req.ctx.role) {
      return next(new AppError('UNAUTHENTICATED', 'Authentication required', 401));
    }
    if (!allowed || !allowed.includes(req.ctx.role)) {
      return next(
        new AppError(
          'FORBIDDEN_ROLE',
          'Insufficient permissions for this action',
          403,
          {},
          'errors.employee_restricted',
        ),
      );
    }
    return next();
  };
}
