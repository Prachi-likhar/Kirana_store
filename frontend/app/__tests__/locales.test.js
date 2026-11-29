import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const appLocalesDir = path.resolve(__dirname, '../src/i18n/locales');
const webLocalesDir = path.resolve(__dirname, '../../web/src/i18n/locales');
const LANGS = ['hi', 'hinglish', 'en', 'mr', 'gu', 'bn', 'ta', 'te'];

describe('mobile app i18n parity with web', () => {
  it('matches web locale JSON files identically across all 8 languages', () => {
    for (const lang of LANGS) {
      const appJson = JSON.parse(fs.readFileSync(path.join(appLocalesDir, `${lang}.json`), 'utf8'));
      const webJson = JSON.parse(fs.readFileSync(path.join(webLocalesDir, `${lang}.json`), 'utf8'));
      assert.deepEqual(appJson, webJson, `Mobile locale ${lang}.json diverged from web`);
    }
  });
});
