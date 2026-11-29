const DEVANAGARI_DIGITS = {
  '०': '0',
  '१': '1',
  '२': '2',
  '३': '3',
  '४': '4',
  '५': '5',
  '६': '6',
  '७': '7',
  '८': '8',
  '९': '9',
};

const NUMBER_WORDS = {
  // English
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5,
  six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, fifteen: 15, twenty: 20,
  thirty: 30, forty: 40, fifty: 50, hundred: 100, thousand: 1000,
  // Hindi / Hinglish
  ek: 1, do: 2, teen: 3, char: 4, paanch: 5, panch: 5,
  chhe: 6, saat: 7, aath: 8, nau: 9, das: 10,
  gyarah: 11, barah: 12, pandrah: 15, bees: 20, pachees: 25,
  tees: 30, chalis: 40, pachas: 50, saath: 60, sattar: 70,
  assi: 80, nabbe: 90, sau: 100, hazar: 1000, hajaar: 1000,
  // Fractions
  aadha: 0.5, adha: 0.5, half: 0.5,
  paav: 0.25, pav: 0.25, quarter: 0.25,
  sava: 1.25, dedh: 1.5, dhai: 2.5,
};

/**
 * Replace Devanagari numerals with ASCII digits.
 */
export function normalizeDigits(input) {
  return String(input || '').replace(/[०-९]/g, (ch) => DEVANAGARI_DIGITS[ch] ?? ch);
}

/**
 * Normalize text for fuzzy product/customer matching:
 * lowercase, ASCII digits, collapsed whitespace, stripped punctuation.
 */
export function normalizeText(input) {
  return normalizeDigits(input)
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Parse Hindi/Hinglish/English spoken number words or numeric strings.
 */
export function parseSpokenNumber(token) {
  if (typeof token === 'number') return token;
  const clean = normalizeDigits(String(token || '')).toLowerCase().trim();
  if (/^\d+(\.\d+)?$/.test(clean)) return Number(clean);
  if (clean in NUMBER_WORDS) return NUMBER_WORDS[clean];
  return null;
}
