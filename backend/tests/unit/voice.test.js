import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

process.env.NODE_ENV = 'test';

const { llmInterpretationSchema } = await import('../../src/modules/voice/schema.js');
const { isNoiseTranscript } = await import('../../src/modules/voice/providers/speech/index.js');
const { resolveRelativeDate } = await import('../../src/modules/voice/resolver.js');
const { renderTemplate } = await import('../../src/modules/voice/templates/index.js');
const { interpretLocally } = await import('../../src/modules/voice/providers/llm/localFallback.js');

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
});
