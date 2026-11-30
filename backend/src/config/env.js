import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  TEST_DATABASE_URL: z.string().optional(),
  JWT_ACCESS_SECRET: z.string().min(16, 'JWT_ACCESS_SECRET must be at least 16 chars'),
  JWT_REFRESH_SECRET: z.string().min(16, 'JWT_REFRESH_SECRET must be at least 16 chars'),
  CORS_ORIGINS: z.string().default('http://localhost:3000'),
  ANTHROPIC_API_KEY: z.string().trim().optional().default(''),
  ANTHROPIC_MODEL: z.string().trim().default('claude-sonnet-5-5'),
  GEMINI_API_KEY: z.string().trim().optional().default(''),
  GEMINI_MODEL: z.string().trim().default('gemini-3-flash-preview'),
  STT_PROVIDER: z.enum(['whisper', 'cloud']).default('whisper'),
  WHISPER_URL: z.string().default('http://localhost:8000/v1/audio/transcriptions'),
  OPENAI_API_KEY: z.string().optional().default(''),
  CLOUD_STT_PROVIDER: z.enum(['sarvam', 'google', 'azure', 'none']).default('sarvam'),
  CLOUD_STT_KEY: z.string().optional().default(''),
  TTS_PROVIDER: z.enum(['none', 'cloud']).default('none'),
  DEFAULT_TIMEZONE: z.string().default('Asia/Kolkata'),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace']).default('info'),
});

export function loadEnv(overrides = process.env) {
  const input =
    overrides.NODE_ENV === 'test'
      ? {
          DATABASE_URL: 'postgresql://postgres:postgres@localhost:5432/sme_store_test',
          JWT_ACCESS_SECRET: 'test_access_secret_at_least_16_chars',
          JWT_REFRESH_SECRET: 'test_refresh_secret_at_least_16_chars',
          ...overrides,
        }
      : overrides;
  const parsed = envSchema.safeParse(input);
  if (!parsed.success) {
    const formatted = parsed.error.issues
      .map((i) => `${i.path.join('.')}: ${i.message}`)
      .join('; ');
    throw new Error(`Invalid environment configuration: ${formatted}`);
  }
  return parsed.data;
}

export const env = loadEnv();
