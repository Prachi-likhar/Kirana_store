import { normalizeText, parseSpokenNumber } from '../../../../lib/text.js';

const UNITS = new Set(['kg', 'gm', 'g', 'litre', 'liter', 'l', 'ml', 'pcs', 'piece', 'packet', 'pack', 'box', 'strip', 'dozen', 'bag', 'meter']);

/**
 * Deterministic local NLU fallback when ANTHROPIC_API_KEY is not configured.
 * Supports Hindi, Hinglish, and English commands for local development/testing.
 */
export function interpretLocally(transcript) {
  const text = normalizeText(transcript);
  const tokens = text.split(' ').filter(Boolean);

  let amountOrQty = null;
  let unit = null;
  const nameTokens = [];

  for (const tok of tokens) {
    const num = parseSpokenNumber(tok);
    if (num !== null && amountOrQty === null) {
      amountOrQty = num;
      continue;
    }
    if (UNITS.has(tok) && !unit) {
      unit = tok === 'g' ? 'gm' : tok === 'liter' || tok === 'l' ? 'litre' : tok === 'piece' ? 'pcs' : tok;
      continue;
    }
    if (!/^(add|create|new|naya|nayi|product|item|karo|banao|stock|in|sale|becha|bechi|aaya|aayi|rupees|rupaye|rs|ka|ki|ke|ko|mein|me)$/.test(tok)) {
      nameTokens.push(tok);
    }
  }

  let intent = 'sale';
  if (/add product|create product|new product|naya product|nayi product|add item|new item|product add|item add/.test(text)) {
    intent = 'add_product';
  } else if (/aaya|aayi|stock in|kharida|received|add stock/.test(text)) {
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
  const productName = nameTokens.join(' ') || tokens[0] || null;

  if (intent === 'add_product') {
    return {
      operations: [
        {
          intent,
          entities: {
            product: productName,
            qty: null,
            unit: unit || 'pcs',
            person: null,
            amount: amountOrQty,
            date: 'aaj',
            paymentMode: null,
          },
          confidence: productName ? 0.9 : 0.65,
          ambiguities: productName ? [] : ['Product name not detected'],
        },
      ],
    };
  }

  return {
    operations: [
      {
        intent,
        entities: {
          product: !isMoneyIntent ? productName : null,
          qty: !isMoneyIntent ? amountOrQty : null,
          unit,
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
