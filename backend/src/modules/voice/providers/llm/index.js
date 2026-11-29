import Anthropic from '@anthropic-ai/sdk';
import { env } from '../../../../config/env.js';
import { AppError } from '../../../../lib/errors.js';
import { llmInterpretationSchema } from '../../schema.js';
import { interpretLocally } from './localFallback.js';

const LLM_TIMEOUT_MS = 10000;

function stripCodeFences(raw) {
  return String(raw || '')
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
}

function buildSystemPrompt({ today, tz, businessType, catalogHints }) {
  return [
    'You are an NLU parser for an Indian SME business assistant.',
    `Business type: ${businessType}. Today: ${today} (${tz}).`,
    'Output ONLY valid JSON matching: {"operations":[{"intent":string,"entities":{"product":string|null,"qty":number|string|null,"unit":string|null,"person":string|null,"amount":number|string|null,"date":string|null,"paymentMode":"cash"|"upi"|"credit"|null},"confidence":0..1,"ambiguities":[string]}]}',
    'Allowed intents: stock_in, sale, stock_query, add_product, khata_credit, khata_payment, supplier_payment, balance_query, expense_add, attendance_mark, salary_query, report_query, reorder_suggestion.',
    'Rules:',
    '- Preserve product names, numbers, units, and relative dates ("aaj", "kal", "parso") verbatim; never invent DB IDs.',
    '- Convert spoken Hindi/Hinglish numbers (ek=1, do=2, dedh=1.5, dhai=2.5, aadha=0.5, paanch=5) to numbers; if unsure add to ambiguities.',
    '- Vague quantities ("kuch", "thoda", "bahut") -> qty: null and add ambiguity.',
    '- Support multiple operations in one sentence.',
    `Catalog hints (names/aliases): ${JSON.stringify(catalogHints)}`,
  ].join('\n');
}

export async function interpretWithLlm({ transcript, locale, today, tz, businessType = 'general', catalogHints = {} }) {
  if (!env.ANTHROPIC_API_KEY) {
    if (env.NODE_ENV !== 'production') {
      return llmInterpretationSchema.parse(interpretLocally(transcript));
    }
    throw new AppError('LLM_FAILED', 'ANTHROPIC_API_KEY is not configured', 502);
  }

  const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY, timeout: LLM_TIMEOUT_MS });
  const system = buildSystemPrompt({ today, tz, businessType, catalogHints });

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
      const validated = llmInterpretationSchema.parse(parsedJson);
      return validated;
    } catch (err) {
      lastError = err;
      userMsg = `Previous output was invalid (${err.message}). Return ONLY valid JSON matching the schema for transcript: ${transcript}`;
    }
  }

  throw new AppError('LLM_FAILED', `Failed to interpret voice command: ${lastError?.message}`, 502);
}
