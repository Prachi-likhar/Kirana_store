import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const cache = new Map();

function loadLang(lang) {
  const key = ['hi', 'hinglish', 'en'].includes(lang) ? lang : 'hi';
  if (!cache.has(key)) {
    const file = path.join(__dirname, `${key}.json`);
    cache.set(key, JSON.parse(fs.readFileSync(file, 'utf8')));
  }
  return cache.get(key);
}

export function renderTemplate(lang, templateKey, vars = {}) {
  const dict = loadLang(lang);
  let text = dict[templateKey] || templateKey;
  for (const [k, v] of Object.entries(vars)) {
    text = text.replaceAll(`{${k}}`, String(v ?? ''));
  }
  return text;
}
