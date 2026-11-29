import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { getBusinessProfile } from '../../src/config/businessProfiles.js';

describe('businessProfiles config', () => {
  it('returns tailored profiles for different business verticals', () => {
    const pharmacy = getBusinessProfile('pharmacy');
    assert.equal(pharmacy.expiryTrackingDefault, true);
    assert.ok(pharmacy.defaultUnits.includes('strip'));

    const apparel = getBusinessProfile('apparel');
    assert.equal(apparel.barcodePrimary, true);
    assert.ok(apparel.defaultUnits.includes('pair'));

    const kirana = getBusinessProfile('kirana');
    assert.ok(kirana.defaultUnits.includes('kg'));
  });

  it('falls back to general profile for unknown business types', () => {
    const fallback = getBusinessProfile('unknown_type');
    assert.equal(fallback.label, 'General Business');
  });
});
