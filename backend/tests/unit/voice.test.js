import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

process.env.NODE_ENV = 'test';

const { llmInterpretationSchema } = await import('../../src/modules/voice/schema.js');
const { isNoiseTranscript } = await import('../../src/modules/voice/providers/speech/index.js');
const { resolveRelativeDate } = await import('../../src/modules/voice/resolver.js');
const { renderTemplate } = await import('../../src/modules/voice/templates/index.js');
const { interpretLocally } = await import('../../src/modules/voice/providers/llm/localFallback.js');
const { interpretWithGemini } = await import('../../src/modules/voice/providers/llm/index.js');
const { loadEnv } = await import('../../src/config/env.js');

describe('voice pipeline unit tests', () => {
  it('validates multi-operation LLM JSON output against zod schema', () => {
    const parsed = llmInterpretationSchema.parse({
      operations: [
        {
          intent: 'stock_in',
          entities: { product: 'Chawal', qty: 20, unit: 'kg', date: 'aaj' },
          confidence: 0.94,
          ambiguities: [],
        },
        {
          intent: 'sale',
          entities: { product: 'Chawal', qty: 5, unit: 'kg', paymentMode: 'cash' },
          confidence: 0.91,
          ambiguities: [],
        },
      ],
    });
    assert.equal(parsed.operations.length, 2);
    assert.equal(parsed.operations[0].intent, 'stock_in');
    assert.equal(parsed.operations[1].entities.paymentMode, 'cash');
  });

  it('rejects unknown intents or empty operations array', () => {
    assert.throws(() => llmInterpretationSchema.parse({ operations: [] }));
    assert.throws(() =>
      llmInterpretationSchema.parse({
        operations: [{ intent: 'drop_database', confidence: 0.9 }],
      }),
    );
  });

  it('filters silence and noise transcripts from STT', () => {
    assert.equal(isNoiseTranscript(''), true);
    assert.equal(isNoiseTranscript('[music]'), true);
    assert.equal(isNoiseTranscript('.'), true);
    assert.equal(isNoiseTranscript('you'), true);
    assert.equal(isNoiseTranscript('चावल 20 किलो आया'), false);
  });

  it('resolves Hindi and English relative dates in shop timezone', () => {
    const now = new Date('2026-11-29T10:00:00Z');
    assert.equal(resolveRelativeDate('aaj', 'Asia/Kolkata', now), '2026-11-29');
    assert.equal(resolveRelativeDate('kal', 'Asia/Kolkata', now), '2026-11-28');
    assert.equal(resolveRelativeDate('parso', 'Asia/Kolkata', now), '2026-11-27');
    assert.equal(resolveRelativeDate('2026-11-15', 'Asia/Kolkata', now), '2026-11-15');
  });

  it('renders deterministic spoken templates in hi, hinglish, and en', () => {
    assert.ok(renderTemplate('hi', 'confirm_prompt', { summary: 'चावल 5 किलो' }).includes('ठीक है?'));
    assert.ok(renderTemplate('hinglish', 'executed_ok', { summary: 'Done' }).startsWith('Ho gaya.'));
    assert.equal(renderTemplate('en', 'undone_ok'), 'Action has been undone.');
  });

  it('parses add_product commands in local rule-based fallback', () => {
    const res = interpretLocally('add product Lux soap 40 rupees');
    assert.equal(res.operations[0].intent, 'add_product');
    assert.equal(res.operations[0].entities.product, 'lux soap');
    assert.equal(res.operations[0].entities.amount, 40);
  });

  it('defaults GEMINI_MODEL to gemini-3-flash-preview and trims GEMINI_API_KEY', () => {
    const cfg = loadEnv({
      NODE_ENV: 'test',
      GEMINI_API_KEY: '  test_key_with_spaces  ',
    });
    assert.equal(cfg.GEMINI_MODEL, 'gemini-3-flash-preview');
    assert.equal(cfg.GEMINI_API_KEY, 'test_key_with_spaces');
  });

  function mockResponse(status, payload) {
    return {
      ok: status >= 200 && status < 300,
      status,
      text: async () => JSON.stringify(payload),
      json: async () => payload,
    };
  }

  it('falls back to available Gemini models on 404 or 503 responses', async () => {
    const calls = [];
    const originalFetch = globalThis.fetch;
    globalThis.fetch = async (url) => {
      const match = String(url).match(/models\/([^:]+):generateContent/);
      const model = match ? match[1] : 'unknown';
      calls.push(model);
      if (calls.length === 1) {
        return mockResponse(404, { error: { code: 404, message: 'Not available' } });
      }
      if (calls.length === 2) {
        return mockResponse(503, { error: { code: 503, message: 'High demand' } });
      }
      return mockResponse(200, {
        candidates: [
          {
            content: {
              parts: [
                {
                  text: JSON.stringify({
                    operations: [
                      {
                        intent: 'add_product',
                        entities: { product: 'Parle G', amount: 10 },
                        confidence: 0.95,
                        ambiguities: [],
                      },
                    ],
                  }),
                },
              ],
            },
          },
        ],
      });
    };

    try {
      const res = await interpretWithGemini({
        system: 'system',
        transcript: 'add product Parle G 10 rupaye',
        locale: 'hi',
        apiKey: 'dummy-key',
        primaryModel: 'gemini-2.5-flash',
      });
      assert.equal(res.operations[0].intent, 'add_product');
      assert.equal(res.operations[0].entities.product, 'Parle G');
      assert.deepEqual(calls, ['gemini-2.5-flash', 'gemini-3-flash-preview', 'gemini-3.5-flash-lite']);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it('stops immediately on 403 auth error without trying fallback models', async () => {
    const calls = [];
    const originalFetch = globalThis.fetch;
    globalThis.fetch = async (url) => {
      const match = String(url).match(/models\/([^:]+):generateContent/);
      calls.push(match ? match[1] : 'unknown');
      return mockResponse(403, { error: { code: 403, message: 'API key invalid' } });
    };

    try {
      await assert.rejects(
        () =>
          interpretWithGemini({
            system: 'system',
            transcript: 'test',
            locale: 'hi',
            apiKey: 'bad-key',
            primaryModel: 'gemini-3-flash-preview',
          }),
        /Gemini API 403/,
      );
      assert.equal(calls.length, 1);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});
