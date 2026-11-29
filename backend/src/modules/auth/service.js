import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env.js';
import { MAX_PIN_ATTEMPTS, PIN_LOCK_MINUTES, ROLES } from '../../config/constants.js';
import { getBusinessProfile } from '../../config/businessProfiles.js';
import { withTransaction } from '../../db/tx.js';
import { db } from '../../db/knex.js';
import { AppError } from '../../lib/errors.js';
import { writeAuditLog } from '../../lib/audit.js';
import * as repo from './repo.js';

const BCRYPT_COST = 10;
const ACCESS_TTL = '15m';
const REFRESH_TTL_DAYS = 30;

// In-memory failed login tracker per phone+IP (15 min lockout after 5 failures)
const failedAttempts = new Map();

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function signAccessToken(user, employeeId = null) {
  const claims = {
    sub: user.id,
    shopId: user.shop_id,
    role: user.role,
  };
  if (employeeId) claims.employeeId = employeeId;
  return jwt.sign(claims, env.JWT_ACCESS_SECRET, { expiresIn: ACCESS_TTL });
}

function checkLockout(key) {
  const record = failedAttempts.get(key);
  if (!record) return;
  if (record.lockedUntil && record.lockedUntil > Date.now()) {
    throw new AppError('RATE_LIMITED', 'Too many failed PIN attempts. Locked for 15 minutes.', 429);
  }
  if (record.lockedUntil && record.lockedUntil <= Date.now()) {
    failedAttempts.delete(key);
  }
}

function recordFailure(key) {
  const current = failedAttempts.get(key) || { count: 0, lockedUntil: null };
  const nextCount = current.count + 1;
  const lockedUntil =
    nextCount >= MAX_PIN_ATTEMPTS ? Date.now() + PIN_LOCK_MINUTES * 60 * 1000 : null;
  failedAttempts.set(key, { count: nextCount, lockedUntil });
}

function clearFailures(key) {
  failedAttempts.delete(key);
}

async function issueTokens(trx, user, employeeId = null, existingFamilyId = null) {
  const accessToken = signAccessToken(user, employeeId);
  const rawRefresh = crypto.randomBytes(40).toString('hex');
  const familyId = existingFamilyId || crypto.randomUUID();
  const expiresAt = new Date(Date.now() + REFRESH_TTL_DAYS * 24 * 60 * 60 * 1000);

  await repo.saveRefreshToken(trx, {
    userId: user.id,
    tokenHash: hashToken(rawRefresh),
    familyId,
    expiresAt,
  });

  return { accessToken, refreshToken: rawRefresh };
}

export async function registerShop({ shopName, ownerName, phone, pin, businessType = 'general', language = 'hi' }) {
  const pinHash = await bcrypt.hash(pin, BCRYPT_COST);

  return withTransaction(async (trx) => {
    const shop = await repo.createShop(trx, {
      name: shopName,
      businessType,
      language,
    });

    const user = await repo.createUser(trx, {
      shopId: shop.id,
      name: ownerName,
      phone,
      pinHash,
      role: ROLES.OWNER,
    });

    const updatedShop = await repo.updateShopOwner(trx, shop.id, user.id);
    await repo.upsertUserLanguagePref(trx, user.id, language);

    const tokens = await issueTokens(trx, user, null);

    await writeAuditLog(
      trx,
      { shopId: shop.id, userId: user.id },
      {
        action: 'register_shop',
        entityType: 'shop',
        entityId: shop.id,
        after: { shopName, businessType, ownerName, phone },
      },
    );

    return {
      user: {
        id: user.id,
        name: user.name,
        phone: user.phone,
        role: user.role,
        shopId: shop.id,
        language,
      },
      shop: {
        id: updatedShop.id,
        name: updatedShop.name,
        businessType: updatedShop.business_type,
        profile: getBusinessProfile(updatedShop.business_type),
        timezone: updatedShop.timezone,
        defaultLanguage: updatedShop.default_language,
      },
      ...tokens,
    };
  });
}

export async function login({ phone, pin, ip = 'unknown' }) {
  const lockKey = `${phone}:${ip}`;
  checkLockout(lockKey);

  const candidates = await repo.findUsersByPhone(db, phone);
  let matchedUser = null;
  for (const candidate of candidates) {
    if (await bcrypt.compare(pin, candidate.pin_hash)) {
      matchedUser = candidate;
      break;
    }
  }

  if (!matchedUser) {
    recordFailure(lockKey);
    throw new AppError('UNAUTHENTICATED', 'Invalid phone or PIN', 401);
  }

  clearFailures(lockKey);

  return withTransaction(async (trx) => {
    let employeeId = null;
    if (matchedUser.role === ROLES.EMPLOYEE) {
      const emp = await repo.findEmployeeByUserId(trx, matchedUser.shop_id, matchedUser.id);
      employeeId = emp ? emp.id : null;
    }

    const tokens = await issueTokens(trx, matchedUser, employeeId);
    const profile = await repo.findUserWithProfile(trx, {
      shopId: matchedUser.shop_id,
      userId: matchedUser.id,
    });

    return {
      user: {
        id: matchedUser.id,
        name: matchedUser.name,
        role: matchedUser.role,
        shopId: matchedUser.shop_id,
        employeeId,
        language: profile?.user?.language || 'hi',
      },
      ...tokens,
    };
  });
}

export async function refresh({ refreshToken }) {
  const tokenHash = hashToken(refreshToken);

  return withTransaction(async (trx) => {
    const existing = await repo.findRefreshTokenByHash(trx, tokenHash);
    if (!existing) {
      throw new AppError('UNAUTHENTICATED', 'Invalid refresh token', 401);
    }

    // Reuse detection: if already revoked, revoke entire token family!
    if (existing.revoked_at) {
      await repo.revokeTokenFamily(trx, existing.family_id);
      throw new AppError('UNAUTHENTICATED', 'Refresh token reuse detected; session revoked', 401);
    }

    if (new Date(existing.expires_at) <= new Date()) {
      await repo.revokeRefreshToken(trx, existing.id);
      throw new AppError('TOKEN_EXPIRED', 'Refresh token expired', 401);
    }

    const user = await trx('users').where({ id: existing.user_id, is_active: true }).first();
    if (!user) {
      throw new AppError('UNAUTHENTICATED', 'User inactive or missing', 401);
    }

    await repo.revokeRefreshToken(trx, existing.id);

    let employeeId = null;
    if (user.role === ROLES.EMPLOYEE) {
      const emp = await repo.findEmployeeByUserId(trx, user.shop_id, user.id);
      employeeId = emp ? emp.id : null;
    }

    return issueTokens(trx, user, employeeId, existing.family_id);
  });
}

export async function logout({ refreshToken }) {
  const tokenHash = hashToken(refreshToken);
  const existing = await repo.findRefreshTokenByHash(db, tokenHash);
  if (existing && !existing.revoked_at) {
    await repo.revokeRefreshToken(db, existing.id);
  }
  return {};
}

export async function getMe(ctx) {
  const data = await repo.findUserWithProfile(db, ctx);
  if (!data || !data.user) {
    throw new AppError('NOT_FOUND', 'User not found', 404);
  }
  return {
    user: {
      id: data.user.id,
      name: data.user.name,
      role: data.user.role,
      shopId: data.user.shop_id,
      language: data.user.language || data.shop?.default_language || 'hi',
    },
    shop: data.shop
      ? {
          id: data.shop.id,
          name: data.shop.name,
          businessType: data.shop.business_type,
          profile: getBusinessProfile(data.shop.business_type),
          timezone: data.shop.timezone,
          defaultLanguage: data.shop.default_language,
        }
      : undefined,
  };
}

export async function updateMyLanguage(ctx, { language }) {
  await repo.upsertUserLanguagePref(db, ctx.userId, language);
  return { language };
}
