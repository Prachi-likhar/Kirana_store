import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { toPaise, fromPaise, multiplyQtyPaise, formatINR } from '../../src/lib/money.js';

describe('money lib', () => {
  it('converts rupees to exact integer paise', () => {
    assert.equal(toPaise(10), 1000);
    assert.equal(toPaise('10.50'), 1050);
    assert.equal(toPaise('0.1'), 10);
    assert.equal(toPaise('-25.75'), -2575);
  });

  it('throws on invalid money precision (> 2 decimals)', () => {
    assert.throws(() => toPaise('10.123'));
    assert.throws(() => toPaise('abc'));
  });

  it('converts integer paise back to rupee strings', () => {
    assert.equal(fromPaise(1050), '10.50');
    assert.equal(fromPaise(5), '0.05');
    assert.equal(fromPaise(-2575), '-25.75');
  });

  it('multiplies fractional quantity by paise with half-up rounding', () => {
    assert.equal(multiplyQtyPaise('1.5', 4500), 6750);
    assert.equal(multiplyQtyPaise(0.25, 10000), 2500);
    assert.equal(multiplyQtyPaise('0.333', 10000), 3330);
  });

  it('formats paise in Indian rupee format', () => {
    assert.ok(formatINR(125050).includes('1,250.50'));
  });
});
