import { AppError } from './errors.js';

/**
 * Convert rupees (number or numeric string) into integer paise.
 * Never uses floating-point arithmetic for money storage.
 */
export function toPaise(rupees) {
  if (typeof rupees === 'bigint') return Number(rupees);
  const str = String(rupees).trim();
  if (!/^-?\d+(\.\d{1,2})?$/.test(str)) {
    throw new AppError('INVALID_MONEY', `Invalid rupee amount: ${rupees}`, 400);
  }
  const negative = str.startsWith('-');
  const clean = negative ? str.slice(1) : str;
  const [whole, frac = ''] = clean.split('.');
  const paise = Number(whole) * 100 + Number(frac.padEnd(2, '0'));
  return negative ? -paise : paise;
}

/**
 * Convert integer paise into exact 2-decimal rupee string.
 */
export function fromPaise(paise) {
  if (!Number.isSafeInteger(Number(paise))) {
    throw new AppError('INVALID_MONEY', 'Paise must be a safe integer', 400);
  }
  const val = Number(paise);
  const negative = val < 0;
  const abs = Math.abs(val);
  const whole = Math.floor(abs / 100);
  const rem = String(abs % 100).padStart(2, '0');
  return `${negative ? '-' : ''}${whole}.${rem}`;
}

/**
 * Multiply quantity (up to 3 decimals) by unit price in integer paise,
 * returning integer paise rounded half-up.
 */
export function multiplyQtyPaise(qty, unitPaise) {
  const qtyStr = String(qty).trim();
  if (!/^\d+(\.\d{1,3})?$/.test(qtyStr)) {
    throw new AppError('INVALID_QTY', `Invalid quantity: ${qty}`, 400);
  }
  if (!Number.isSafeInteger(Number(unitPaise)) || Number(unitPaise) < 0) {
    throw new AppError('INVALID_MONEY', 'Unit price must be a non-negative integer in paise', 400);
  }
  const [whole, frac = ''] = qtyStr.split('.');
  const milliQty = BigInt(whole) * 1000n + BigInt(frac.padEnd(3, '0'));
  const totalMilliPaise = milliQty * BigInt(unitPaise);
  // Half-up rounding when dividing by 1000
  const rounded = (totalMilliPaise + 500n) / 1000n;
  return Number(rounded);
}

/**
 * Format integer paise into Indian Rupee display string (e.g., "₹1,250.50").
 */
export function formatINR(paise) {
  const num = Number(paise) / 100;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);
}
