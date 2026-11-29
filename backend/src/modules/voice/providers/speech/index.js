import { env } from '../../../../config/env.js';
import { AppError } from '../../../../lib/errors.js';

const STT_TIMEOUT_MS = 8000;
const NOISE_TOKENS = new Set(['', '.', '..', '...', '[music]', '[applause]', '[silence]', 'you', 'thank you']);

export function isNoiseTranscript(text) {
  const clean = String(text || '').trim().toLowerCase();
  return NOISE_TOKENS.has(clean);
}

async function fetchWithTimeout(url, options, timeoutMs = STT_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function transcribeWithWhisper(buffer, { mime, languageHint = 'hi' }) {
  const form = new FormData();
  form.append('file', new Blob([buffer], { type: mime }), 'audio.webm');
  form.append('model', 'whisper-1');
  if (languageHint && languageHint !== 'hinglish') {
    form.append('language', languageHint);
  }

  const headers = {};
  const url = env.OPENAI_API_KEY
    ? 'https://api.openai.com/v1/audio/transcriptions'
    : env.WHISPER_URL;
  if (env.OPENAI_API_KEY) {
    headers.Authorization = `Bearer ${env.OPENAI_API_KEY}`;
  }

  const res = await fetchWithTimeout(url, { method: 'POST', headers, body: form });
  if (!res.ok) {
    throw new Error(`Whisper STT failed with status ${res.status}`);
  }
  const json = await res.json();
  return {
    text: json.text || '',
    language: json.language || languageHint,
    confidence: null,
    provider: 'whisper',
  };
}

async function transcribeWithSarvam(buffer, { mime, languageHint = 'hi' }) {
  if (!env.CLOUD_STT_KEY) {
    throw new Error('CLOUD_STT_KEY is not configured for Sarvam STT');
  }
  const form = new FormData();
  form.append('file', new Blob([buffer], { type: mime }), 'audio.wav');
  form.append('language_code', languageHint === 'en' ? 'en-IN' : 'hi-IN');

  const res = await fetchWithTimeout('https://api.sarvam.ai/speech-to-text', {
    method: 'POST',
    headers: { 'api-subscription-key': env.CLOUD_STT_KEY },
    body: form,
  });
  if (!res.ok) {
    throw new Error(`Sarvam STT failed with status ${res.status}`);
  }
  const json = await res.json();
  return {
    text: json.transcript || '',
    language: json.language_code || languageHint,
    confidence: json.confidence ?? null,
    provider: 'sarvam',
  };
}

export async function transcribeAudio(buffer, opts = {}) {
  const startedAt = Date.now();
  const fn =
    env.STT_PROVIDER === 'cloud' && env.CLOUD_STT_PROVIDER === 'sarvam'
      ? transcribeWithSarvam
      : transcribeWithWhisper;

  let lastErr = null;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const result = await fn(buffer, opts);
      return {
        ...result,
        empty: isNoiseTranscript(result.text),
        durationMs: Date.now() - startedAt,
      };
    } catch (err) {
      lastErr = err;
    }
  }
  throw new AppError('STT_FAILED', lastErr?.message || 'Speech-to-text provider failed', 502);
}
