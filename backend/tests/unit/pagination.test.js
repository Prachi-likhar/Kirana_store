import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { parsePagination } from '../../src/lib/pagination.js';

describe('pagination helper', () => {
  it('defaults to page 1 and limit 20', () => {
    assert.deepEqual(parsePagination({}), { page: 1, limit: 20, offset: 0 });
  });

  it('caps limit at 100 and clamps page to >= 1', () => {
    assert.deepEqual(parsePagination({ page: '0', limit: '500' }), {
      page: 1,
      limit: 100,
      offset: 0,
    });
    assert.deepEqual(parsePagination({ page: '3', limit: '25' }), {
      page: 3,
      limit: 25,
      offset: 50,
    });
  });
});
