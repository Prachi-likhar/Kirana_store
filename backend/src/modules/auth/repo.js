import { scoped } from '../../db/tx.js';

export async function createShop(trx, data) {
  const [shop] = await trx('shops')
    .insert({
      name: data.name,
      business_type: data.businessType || 'general',
      default_language: data.language || 'hi',
    })
    .returning('*');
  return shop;
}

export async function updateShopOwner(trx, shopId, ownerUserId) {
  const [shop] = await trx('shops')
    .where({ id: shopId })
    .update({ owner_user_id: ownerUserId, updated_at: trx.fn.now() })
    .returning('*');
  return shop;
}

export async function createUser(trx, data) {
  const [user] = await trx('users')
    .insert({
      shop_id: data.shopId,
      name: data.name,
      phone: data.phone,
      pin_hash: data.pinHash,
      role: data.role,
    })
    .returning('*');
  return user;
}

export async function upsertUserLanguagePref(trx, userId, language) {
  await trx('user_language_preferences')
    .insert({ user_id: userId, language })
    .onConflict('user_id')
    .merge({ language, updated_at: trx.fn.now() });
}

export async function findUsersByPhone(trx, phone) {
  return trx('users')
    .where({ phone, is_active: true })
    .select('*');
}

export async function findUserWithProfile(trx, ctx) {
  const user = await scoped(trx, 'users', ctx)
    .where({ 'users.id': ctx.userId })
    .leftJoin('user_language_preferences as ulp', 'ulp.user_id', 'users.id')
    .select(
      'users.id',
      'users.shop_id',
      'users.name',
      'users.phone',
      'users.role',
      'ulp.language',
      'ulp.tts_enabled',
    )
    .first();
  if (!user) return null;

  const shop = await trx('shops')
    .where({ id: ctx.shopId })
    .select('id', 'name', 'business_type', 'timezone', 'default_language', 'settings')
    .first();

  return { user, shop };
}

export async function findEmployeeByUserId(trx, shopId, userId) {
  return trx('employees')
    .where({ shop_id: shopId, user_id: userId, is_active: true })
    .first();
}

export async function saveRefreshToken(trx, data) {
  const [row] = await trx('refresh_tokens')
    .insert({
      user_id: data.userId,
      token_hash: data.tokenHash,
      family_id: data.familyId,
      expires_at: data.expiresAt,
    })
    .returning('*');
  return row;
}

export async function findRefreshTokenByHash(trx, tokenHash) {
  return trx('refresh_tokens').where({ token_hash: tokenHash }).first();
}

export async function revokeRefreshToken(trx, id) {
  await trx('refresh_tokens')
    .where({ id })
    .update({ revoked_at: trx.fn.now() });
}

export async function revokeTokenFamily(trx, familyId) {
  await trx('refresh_tokens')
    .where({ family_id: familyId })
    .whereNull('revoked_at')
    .update({ revoked_at: trx.fn.now() });
}
