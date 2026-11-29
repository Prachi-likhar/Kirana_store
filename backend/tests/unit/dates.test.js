import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { todayInTz, periodMonthStart, daysInMonth } from '../../src/lib/dates.js';

describe('dates lib', () => {
  it('formats YYYY-MM-DD in Asia/Kolkata timezone', () => {
    const sample = new Date('2026-11-29T20:00:00Z');
    assert.equal(todayInTz('Asia/Kolkata', sample), '2026-11-30');
  });

  it('extracts period month start and days in month', () => {
    assert.equal(periodMonthStart('2026-11-29'), '2026-11-01');
    assert.equal(daysInMonth('2026-02'), 28);
    assert.equal(daysInMonth('2024-02'), 29);
  });
});
