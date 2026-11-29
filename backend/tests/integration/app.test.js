import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';

process.env.NODE_ENV = 'test';
const { createApp } = await import('../../src/app.js');

describe('HTTP app envelope & security boundaries', () => {
  const app = createApp();

  it('returns ok:true on GET /api/v1/health', async () => {
    const res = await request(app).get('/api/v1/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.ok, true);
    assert.equal(res.body.data.status, 'ok');
  });

  it('returns standard NOT_FOUND envelope on unknown routes', async () => {
    const res = await request(app).get('/api/v1/nonexistent');
    assert.equal(res.status, 404);
    assert.equal(res.body.ok, false);
    assert.equal(res.body.error.code, 'NOT_FOUND');
  });

  it('rejects unauthenticated access to protected routes with 401 UNAUTHENTICATED', async () => {
    const res = await request(app).get('/api/v1/products');
    assert.equal(res.status, 401);
    assert.equal(res.body.ok, false);
    assert.equal(res.body.error.code, 'UNAUTHENTICATED');
  });

  it('validates auth login payload with 400 VALIDATION_FAILED', async () => {
    const res = await request(app).post('/api/v1/auth/login').send({ phone: '123', pin: '1' });
    assert.equal(res.status, 400);
    assert.equal(res.body.ok, false);
    assert.equal(res.body.error.code, 'VALIDATION_FAILED');
  });
});
