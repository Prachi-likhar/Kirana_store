import Anthropic from '@anthropic-ai/sdk';
import { env } from '../../../../config/env.js';
import { AppError } from '../../../../lib/errors.js';
import { llmInterpretationSchema } from '../../schema.js';
import { interpretLocally } from './localFallback.js';

const LLM_TIMEOUT_MS = 10000;
const GEMINI_FALLBACK_MODELS = [
  'gemini-3-flash-preview',
  'gemini-3.5-flash-lite',
  'gemini-3.1-flash-lite',
  'gemini-3.8-flash',
];
const MODEL_RETRY_STATUSES = new Set([404, 429, 500, 502, 503, 504]);
const AUTH_ERROR_STATUSES = new Set([400, 401, 403]);

function stripCodeFences(raw) {
  return String(raw || '')
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
}

function buildSystemPrompt({ today, tz, businessType, catalogHints }) {
  return [
    'You are an intelligent NLU parser for an Indian SME business assistant.',
    `Business type: ${businessType}. Today: ${today} (${tz}).`,
    'Your job is to extract structured actions from natural Hindi, Hinglish, or English speech. NEVER copy filler words ("mere shop mein", "add karo", "please", "rupaye ka") into product or person names — extract ONLY the clean, real product name (e.g. "Parle-G Biscuit", "Lux Soap", "Dolo 650") or person name.',
    'Output ONLY valid JSON matching: {"operations":[{"intent":string,"entities":{"product":string|null,"qty":number|string|null,"unit":string|null,"person":string|null,"amount":number|string|null,"date":string|null,"paymentMode":"cash"|"upi"|"credit"|null},"confidence":0..1,"ambiguities":[string]}]}',
    'Allowed intents: stock_in, sale, stock_query, add_product, khata_credit, khata_payment, supplier_payment, balance_query, expense_add, attendance_mark, salary_query, report_query, reorder_suggestion.',
    'Rules:',
    '- For add_product: put clean product name in "product", unit (kg/gm/litre/pcs/packet/strip/box) in "unit", selling price in "amount" (number in rupees), and opening stock qty in "qty" if mentioned.',
    '- Convert spoken Hindi/Hinglish numbers (ek=1, do=2, dedh=1.5, dhai=2.5, aadha=0.5, paanch=5, das=10, bees=20, pachas=50, sau=100) to digits.',
    '- Vague quantities ("kuch", "thoda", "bahut") -> qty: null and add ambiguity.',
    '- Keep relative dates ("aaj", "kal", "parso") verbatim.',
    '- Support multiple operations in one sentence.',
    `Catalog hints (existing names/aliases): ${JSON.stringify(catalogHints)}`,
  ].join('\n');
}

async function requestGeminiOnce({ model, apiKey, prompt }) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), LLM_TIMEOUT_MS);

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.1,
        },
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      const errBody = await res.text();
      const err = new Error(`Gemini API ${res.status}: ${errBody.slice(0, 200)}`);
      err.status = res.status;
      throw err;
    }

    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const parsedJson = JSON.parse(stripCodeFences(rawText));
    return llmInterpretationSchema.parse(parsedJson);
  } finally {
    clearTimeout(timer);
  }
}

export async function interpretWithGemini({
  system,
  transcript,
  locale,
  apiKey = env.GEMINI_API_KEY,
  primaryModel = env.GEMINI_MODEL,
}) {
  const models = [...new Set([primaryModel, ...GEMINI_FALLBACK_MODELS].filter(Boolean))];
  let lastError = null;

  for (const model of models) {
    let prompt = `${system}\n\nLocale: ${locale}\nTranscript: ${transcript}`;

    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        return await requestGeminiOnce({ model, apiKey, prompt });
      } catch (err) {
        lastError = err;
        if (AUTH_ERROR_STATUSES.has(err.status)) {
          throw err;
        }
        if (MODEL_RETRY_STATUSES.has(err.status) || err.name === 'AbortError') {
          break;
        }
        prompt = `${system}\n\nPrevious JSON was invalid (${err.message}). Return ONLY valid JSON for: ${transcript}`;
      }
    }
  }
  throw lastError;
}

async function interpretWithAnthropic({ system, transcript, locale }) {
  const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY, timeout: LLM_TIMEOUT_MS });
  let userMsg = `Locale: ${locale}\nTranscript: ${transcript}`;
  let lastError = null;

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await client.messages.create({
        model: env.ANTHROPIC_MODEL,
        max_tokens: 800,
        system,
        messages: [{ role: 'user', content: userMsg }],
      });
      const rawText = response.content?.[0]?.type === 'text' ? response.content[0].text : '';
      const parsedJson = JSON.parse(stripCodeFences(rawText));
      return llmInterpretationSchema.parse(parsedJson);
    } catch (err) {
      lastError = err;
      userMsg = `Previous output was invalid (${err.message}). Return ONLY valid JSON for: ${transcript}`;
    }
  }
  throw lastError;
}

export async function interpretWithLlm({ transcript, locale, today, tz, businessType = 'general', catalogHints = {} }) {
  const system = buildSystemPrompt({ today, tz, businessType, catalogHints });

  if (env.GEMINI_API_KEY) {
    try {
      return await interpretWithGemini({ system, transcript, locale });
    } catch (err) {
      if (env.NODE_ENV !== 'production') {
        console.warn('Gemini NLU failed, falling back to local parser:', err.message);
        return llmInterpretationSchema.parse(interpretLocally(transcript));
      }
      throw new AppError('LLM_FAILED', `Gemini NLU failed: ${err.message}`, 502);
    }
  }

  if (env.ANTHROPIC_API_KEY) {
    try {
      return await interpretWithAnthropic({ system, transcript, locale });
    } catch (err) {
      throw new AppError('LLM_FAILED', `Anthropic NLU failed: ${err.message}`, 502);
    }
  }

  if (env.NODE_ENV !== 'production') {
    return llmInterpretationSchema.parse(interpretLocally(transcript));
  }

  throw new AppError('LLM_FAILED', 'No LLM API key configured (GEMINI_API_KEY or ANTHROPIC_API_KEY)', 502);
}
