export class AppError extends Error {
  constructor(code, message, status = 400, details = null, i18nKey = null) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.status = status;
    this.details = details;
    this.i18nKey = i18nKey;
  }
}

export function notFound(message = 'Resource not found', code = 'NOT_FOUND') {
  return new AppError(code, message, 404);
}

export function forbidden(message = 'Access denied', code = 'FORBIDDEN', i18nKey = 'errors.employee_restricted') {
  return new AppError(code, message, 403, null, i18nKey);
}

export function unauthorized(message = 'Authentication required', code = 'UNAUTHORIZED') {
  return new AppError(code, message, 401);
}

export function badRequest(message = 'Invalid request', code = 'VALIDATION_ERROR', details = null) {
  return new AppError(code, message, 400, details);
}

export function conflict(message = 'Conflict', code = 'CONFLICT', details = null) {
  return new AppError(code, message, 409, details);
}
