import { AppError } from './errors.js';

/**
 * Parse quantity string/number into integer milli-units (3 decimal precision).
 */
export function toMilliQty(qty) {
  const str = String(qty).trim();
  if (!/^-?\d+(\.\d{1,3})?$/.test(str)) {
    throw new AppError('INVALID_QTY', `Invalid quantity (max 3 decimals): ${qty}`, 400);
  }
  const negative = str.startsWith('-');
  const clean = negative ? str.slice(1) : str;
  const [whole, frac = ''] = clean.split('.');
  const val = Number(whole) * 1000 + Number(frac.padEnd(3, '0'));
  return negative ? -val : val;
}

/**
 * Convert integer milli-units back to canonical decimal string (trimmed trailing zeros).
 */
export function fromMilliQty(milli) {
  const negative = milli < 0;
  const abs = Math.abs(milli);
  const whole = Math.floor(abs / 1000);
  const frac = String(abs % 1000).padStart(3, '0').replace(/0+$/, '');
  const base = frac ? `${whole}.${frac}` : `${whole}`;
  return negative ? `-${base}` : base;
}

export function addQty(a, b) {
  return fromMilliQty(toMilliQty(a) + toMilliQty(b));
}

export function subQty(a, b) {
  return fromMilliQty(toMilliQty(a) - toMilliQty(b));
}
