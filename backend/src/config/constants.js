export const ROLES = Object.freeze({
  OWNER: 'owner',
  EMPLOYEE: 'employee',
});

export const BUSINESS_TYPES = Object.freeze([
  'kirana',
  'retail',
  'wholesale',
  'pharmacy',
  'apparel',
  'electronics',
  'hardware',
  'services',
  'general',
]);

export const LANGUAGES = Object.freeze(['hi', 'hinglish', 'en', 'mr', 'gu', 'bn', 'ta', 'te']);

export const PAYMENT_MODES = Object.freeze(['cash', 'upi', 'credit']);

export const VOICE_CONFIDENCE_THRESHOLD = 0.8;
export const VOICE_UNDO_WINDOW_MINUTES = 5;
export const MAX_PIN_ATTEMPTS = 5;
export const PIN_LOCK_MINUTES = 15;
