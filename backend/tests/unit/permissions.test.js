import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { canPerform } from '../../src/modules/auth/permissions.js';
import { ROLES } from '../../src/config/constants.js';

describe('RBAC permissions matrix', () => {
  it('allows owner to manage all business modules and voice intents', () => {
    assert.equal(canPerform(ROLES.OWNER, 'products:manage'), true);
    assert.equal(canPerform(ROLES.OWNER, 'khata:manage'), true);
    assert.equal(canPerform(ROLES.OWNER, 'payroll:manage'), true);
    assert.equal(canPerform(ROLES.OWNER, 'intent:sale_create'), true);
    assert.equal(canPerform(ROLES.OWNER, 'intent:attendance_mark'), true);
  });

  it('restricts employee to self-service routes and intents only', () => {
    assert.equal(canPerform(ROLES.EMPLOYEE, 'me:attendance'), true);
    assert.equal(canPerform(ROLES.EMPLOYEE, 'me:leave'), true);
    assert.equal(canPerform(ROLES.EMPLOYEE, 'me:salary'), true);
    assert.equal(canPerform(ROLES.EMPLOYEE, 'intent:attendance_mark'), true);
    assert.equal(canPerform(ROLES.EMPLOYEE, 'intent:salary_query'), true);

    assert.equal(canPerform(ROLES.EMPLOYEE, 'products:manage'), false);
    assert.equal(canPerform(ROLES.EMPLOYEE, 'khata:manage'), false);
    assert.equal(canPerform(ROLES.EMPLOYEE, 'finance:read'), false);
    assert.equal(canPerform(ROLES.EMPLOYEE, 'intent:sale_create'), false);
  });
});
