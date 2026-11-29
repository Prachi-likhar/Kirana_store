export type UserRole = 'owner' | 'employee';

export type BusinessType =
  | 'kirana'
  | 'retail'
  | 'wholesale'
  | 'pharmacy'
  | 'apparel'
  | 'electronics'
  | 'hardware'
  | 'services'
  | 'general';

export type LanguageCode = 'hi' | 'hinglish' | 'en' | 'mr' | 'gu' | 'bn' | 'ta' | 'te';

export interface ApiSuccess<T> {
  ok: true;
  data: T;
  meta?: { page?: number; limit?: number; total?: number };
}

export interface ApiErrorPayload {
  ok: false;
  error: {
    code: string;
    message: string;
    i18nKey: string;
    details: Record<string, unknown>;
  };
}

export interface AuthUser {
  id: string;
  name: string;
  role: UserRole;
  shopId: string;
  employeeId?: string | null;
  language: LanguageCode;
}

export interface ShopProfile {
  id: string;
  name: string;
  businessType: BusinessType;
  timezone: string;
  defaultLanguage: LanguageCode;
  profile?: {
    label: string;
    defaultUnits: string[];
  };
}

export interface VoiceInterpretResponse {
  voiceCommandId: string;
  status: string;
  operations: Array<{
    id: string;
    intent: string;
    entities: Record<string, unknown>;
    confidence: number;
    ambiguities: string[];
  }>;
  clarifications: Array<{
    id: string;
    kind: string;
    question: string;
    options: Array<{ value: string; label: string; hint?: string }>;
  }>;
  card: {
    title: string;
    lines: Array<{ text: string; date?: string }>;
    warnings: string[];
  };
  spokenText: string;
  requiresConfirmation: boolean;
}
