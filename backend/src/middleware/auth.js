import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AppError } from '../lib/errors.js';

export function authMiddleware(req, _res, next) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    return next(new AppError('UNAUTHENTICATED', 'Missing or invalid Authorization header', 401));
  }

  const token = header.slice(7).trim();
  try {
    const payload = jwt.verify(token, env.JWT_ACCESS_SECRET);
    req.user = {
      sub: payload.sub,
      shopId: payload.shopId,
      role: payload.role,
      employeeId: payload.employeeId || null,
    };
    return next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return next(new AppError('TOKEN_EXPIRED', 'Access token expired', 401));
    }
    return next(new AppError('UNAUTHENTICATED', 'Invalid access token', 401));
  }
}
