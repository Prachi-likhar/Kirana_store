import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

process.env.NODE_ENV = 'test';

const { requireRole } = await import('../../src/middleware/requireRole.js');
const { errorHandler } = await import('../../src/middleware/errorHandler.js');
const { scoped } = await import('../../src/db/tx.js');
const { ROLES } = await import('../../src/config/constants.js');

describe('middleware & tenant isolation', () => {
  it('rejects employee hitting owner-only route with FORBIDDEN_ROLE and empty details', () => {
    const mw = requireRole('products:manage');
    const req = { ctx: { role: ROLES.EMPLOYEE } };
    let capturedErr = null;
    mw(req, {}, (err) => {
      capturedErr = err;
    });

    assert.ok(capturedErr);
    assert.equal(capturedErr.code, 'FORBIDDEN_ROLE');
    assert.equal(capturedErr.status, 403);
    assert.deepEqual(capturedErr.details, {});
  });

  it('throws if scoped() is called without tenant shopId', () => {
    const fakeTrx = () => ({});
    assert.throws(() => scoped(fakeTrx, 'products', null), /Missing shop tenant context/);
    assert.throws(() => scoped(fakeTrx, 'products', {}), /Missing shop tenant context/);
  });

  it('formats AppError into standard API error envelope', () => {
    let statusCode = 0;
    let body = null;
    const res = {
      status(code) {
        statusCode = code;
        return this;
      },
      json(payload) {
        body = payload;
      },
    };
    const mw = requireRole('finance:read');
    let err = null;
    mw({ ctx: { role: ROLES.EMPLOYEE } }, {}, (e) => {
      err = e;
    });
    errorHandler(err, {}, res, () => {});
    assert.equal(statusCode, 403);
    assert.equal(body.ok, false);
    assert.equal(body.error.code, 'FORBIDDEN_ROLE');
    assert.equal(body.error.i18nKey, 'errors.employee_restricted');
  });
});
