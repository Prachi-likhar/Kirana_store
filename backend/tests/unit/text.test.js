import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeDigits, normalizeText, parseSpokenNumber } from '../../src/lib/text.js';

describe('text lib', () => {
  it('converts Devanagari digits to ASCII', () => {
    assert.equal(normalizeDigits('२५०'), '250');
    assert.equal(normalizeDigits('१२.५'), '12.5');
  });

  it('normalizes product and customer names', () => {
    assert.equal(normalizeText('  Tata   Salt (1kg)! '), 'tata salt 1kg');
    assert.equal(normalizeText('रमेश  जी'), 'रमेश जी');
  });

  it('parses Hindi/Hinglish and English spoken numbers', () => {
    assert.equal(parseSpokenNumber('aadha'), 0.5);
    assert.equal(parseSpokenNumber('dedh'), 1.5);
    assert.equal(parseSpokenNumber('dhai'), 2.5);
    assert.equal(parseSpokenNumber('panch'), 5);
    assert.equal(parseSpokenNumber('pachas'), 50);
    assert.equal(parseSpokenNumber('25'), 25);
    assert.equal(parseSpokenNumber('unknown'), null);
  });
});
