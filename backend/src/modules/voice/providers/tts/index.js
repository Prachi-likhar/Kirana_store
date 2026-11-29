import { env } from '../../../../config/env.js';
import { AppError } from '../../../../lib/errors.js';

export async function synthesizeSpeech(_text, _language = 'hi') {
  if (env.TTS_PROVIDER === 'none') {
    throw new AppError('TTS_NOT_CONFIGURED', 'TTS provider is disabled', 501);
  }
  throw new AppError('TTS_NOT_CONFIGURED', 'Cloud TTS provider not configured', 501);
}
