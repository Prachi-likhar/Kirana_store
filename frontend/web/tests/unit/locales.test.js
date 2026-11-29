import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const localesDir = path.resolve(__dirname, '../../src/i18n/locales');
const LANGS = ['hi', 'hinglish', 'en', 'mr', 'gu', 'bn', 'ta', 'te'];

function flattenKeys(obj, prefix = '') {
  return Object.entries(obj).flatMap(([k, v]) => {
    const key = prefix ? `${prefix}.${k}` : k;
    return v && typeof v === 'object' ? flattenKeys(v, key) : [key];
  });
}

describe('web i18n locales', () => {
  it('ensures all 8 locale files exist and have identical key sets', () => {
    const baseKeys = flattenKeys(
      JSON.parse(fs.readFileSync(path.join(localesDir, 'hi.json'), 'utf8')),
    ).sort();

    for (const lang of LANGS) {
      const data = JSON.parse(fs.readFileSync(path.join(localesDir, `${lang}.json`), 'utf8'));
      const keys = flattenKeys(data).sort();
      assert.deepEqual(keys, baseKeys, `Mismatch in locale keys for ${lang}`);
    }
  });
});
