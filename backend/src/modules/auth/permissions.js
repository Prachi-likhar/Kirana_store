import { ROLES } from '../../config/constants.js';

const OWNER_ONLY = [ROLES.OWNER];
const BOTH_ROLES = [ROLES.OWNER, ROLES.EMPLOYEE];

/**
 * Single source of truth for HTTP route and voice intent permissions.
 * Both requireRole middleware and the voice executor import this matrix.
 */
export const PERMISSIONS = Object.freeze({
  // Self & Auth
  'me:read': BOTH_ROLES,
  'me:language': BOTH_ROLES,

  // Owner-only business operations
  'products:manage': OWNER_ONLY,
  'stock:manage': OWNER_ONLY,
  'sales:manage': OWNER_ONLY,
  'purchases:manage': OWNER_ONLY,
  'customers:manage': OWNER_ONLY,
  'suppliers:manage': OWNER_ONLY,
  'khata:manage': OWNER_ONLY,
  'expenses:manage': OWNER_ONLY,
  'employees:manage': OWNER_ONLY,
  'payroll:manage': OWNER_ONLY,
  'finance:read': OWNER_ONLY,
  'insights:read': OWNER_ONLY,
  'settings:manage': OWNER_ONLY,
  'notifications:manage': BOTH_ROLES,

  // Employee self-service
  'me:attendance': BOTH_ROLES,
  'me:leave': BOTH_ROLES,
  'me:salary': BOTH_ROLES,

  // Voice intents
  'intent:sale_create': OWNER_ONLY,
  'intent:stock_in': OWNER_ONLY,
  'intent:stock_adjust': OWNER_ONLY,
  'intent:khata_credit': OWNER_ONLY,
  'intent:khata_payment': OWNER_ONLY,
  'intent:expense_log': OWNER_ONLY,
  'intent:finance_query': OWNER_ONLY,
  'intent:attendance_mark': BOTH_ROLES,
  'intent:salary_query': BOTH_ROLES,
  'intent:leave_request': BOTH_ROLES,
});

export function canPerform(role, permissionKey) {
  const allowed = PERMISSIONS[permissionKey];
  return Array.isArray(allowed) && allowed.includes(role);
}
