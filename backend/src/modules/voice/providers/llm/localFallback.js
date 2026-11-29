import { normalizeText, parseSpokenNumber } from '../../../../lib/text.js';

/**
 * Deterministic local NLU fallback when ANTHROPIC_API_KEY is not configured.
 * Supports Hindi, Hinglish, and English commands for local development/testing.
 */
export function interpretLocally(transcript) {
  const text = normalizeText(transcript);
  const tokens = text.split(' ').filter(Boolean);

  // Extract first numeric or spoken number
  let amountOrQty = null;
  for (const tok of tokens) {
    const val = parseSpokenNumber(tok);
    if (val !== null) {
      amountOrQty = val;
      break;
    }
  }

  let intent = 'sale';
  if (/aaya|aayi|stock in|kharida|received|add stock/.test(text)) {
    intent = 'stock_in';
  } else if (/udhar|credit|likh do|khata/.test(text) && !/jama|diya|paid|payment/.test(text)) {
    intent = 'khata_credit';
  } else if (/jama|vasool|wapas|payment|diya/.test(text)) {
    intent = /supplier|wholesale/.test(text) ? 'supplier_payment' : 'khata_payment';
  } else if (/kharch|expense|bill|rent|bijli/.test(text)) {
    intent = 'expense_add';
  } else if (/attendance|haziri|haaziri|present/.test(text)) {
    intent = 'attendance_mark';
  } else if (/salary|pagar|tankhah/.test(text)) {
    intent = 'salary_query';
  } else if (/bikri|munafa|profit|report|hisab|hisaab/.test(text)) {
    intent = 'report_query';
  } else if (/kitna bacha|stock|bacha hai/.test(text)) {
    intent = 'stock_query';
  }

  const paymentMode = /upi|gpay|phonepe|paytm/.test(text)
    ? 'upi'
    : /udhar|credit/.test(text)
      ? 'credit'
      : 'cash';

  const isMoneyIntent = ['khata_credit', 'khata_payment', 'supplier_payment', 'expense_add'].includes(intent);

  return {
    operations: [
      {
        intent,
        entities: {
          product: !isMoneyIntent ? tokens[0] || null : null,
          qty: !isMoneyIntent ? amountOrQty : null,
          unit: null,
          person: intent.startsWith('khata') || intent === 'supplier_payment' ? tokens[0] || null : null,
          amount: isMoneyIntent ? amountOrQty : null,
          date: /kal/.test(text) ? 'kal' : 'aaj',
          paymentMode,
        },
        confidence: amountOrQty !== null ? 0.88 : 0.65,
        ambiguities: amountOrQty === null ? ['Quantity or amount not detected'] : [],
      },
    ],
  };
}
