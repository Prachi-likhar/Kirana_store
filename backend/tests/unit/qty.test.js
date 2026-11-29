import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { toMilliQty, fromMilliQty, addQty, subQty } from '../../src/lib/qty.js';

describe('qty lib', () => {
  it('converts decimal quantities to milli-units without float drift', () => {
    assert.equal(toMilliQty('1.25'), 1250);
    assert.equal(toMilliQty('0.5'), 500);
    assert.equal(toMilliQty(2), 2000);
  });

  it('adds and subtracts quantities cleanly', () => {
    assert.equal(addQty('0.1', '0.2'), '0.3');
    assert.equal(subQty('1.5', '0.25'), '1.25');
    assert.equal(subQty('1.000', '1'), '0');
  });

  it('formats milli-units without trailing zeros', () => {
    assert.equal(fromMilliQty(2500), '2.5');
    assert.equal(fromMilliQty(3000), '3');
  });
});
