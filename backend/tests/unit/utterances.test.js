import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { VOICE_INTENTS, READ_ONLY_INTENTS } from '../../src/modules/voice/schema.js';
import { canPerform } from '../../src/modules/auth/permissions.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const utterances = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, '../voice-utterances/utterances.json'), 'utf8'),
);

const INTENT_PERM = {
  sale: 'intent:sale_create',
  stock_in: 'intent:stock_in',
  khata_credit: 'intent:khata_credit',
  khata_payment: 'intent:khata_payment',
  supplier_payment: 'suppliers:manage',
  expense_add: 'intent:expense_log',
  attendance_mark: 'intent:attendance_mark',
  salary_query: 'intent:salary_query',
  stock_query: 'products:manage',
  report_query: 'finance:read',
};

describe('voice utterances regression dataset', () => {
  it('validates all multi-vertical utterances, intents, and RBAC expectations', () => {
    assert.ok(utterances.length >= 15);
    for (const u of utterances) {
      assert.ok(VOICE_INTENTS.includes(u.expectedIntent), `Invalid intent in ${u.id}`);
      const perm = INTENT_PERM[u.expectedIntent];
      if (u.expectErrorCode === 'FORBIDDEN_ROLE') {
        assert.equal(canPerform(u.role, perm), false, `${u.id} should be forbidden for ${u.role}`);
      } else if (perm) {
        assert.equal(canPerform(u.role, perm), true, `${u.id} should be allowed for ${u.role}`);
      }
      if (u.expectConfirm === false && !u.expectErrorCode) {
        assert.equal(READ_ONLY_INTENTS.has(u.expectedIntent), true);
      }
    }
  });
});
