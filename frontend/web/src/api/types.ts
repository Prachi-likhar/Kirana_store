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
    expiryTrackingDefault: boolean;
    barcodePrimary: boolean;
    gstInvoiceDefault: boolean;
  };
}

export interface Product {
  id: string;
  name: string;
  unit: string;
  sku?: string | null;
  barcode?: string | null;
  mrpPaise: number;
  sellPricePaise: number;
  costPricePaise: number;
  reorderLevel: string;
  stockQty?: string;
  isActive: boolean;
}

export interface Customer {
  id: string;
  name: string;
  phone?: string | null;
  phoneLast4?: string;
  creditLimitPaise: number;
  balancePaise?: number;
}

export interface VoiceInterpretResponse {
  voiceCommandId: string;
  status: 'interpreted' | 'needs_clarification' | 'awaiting_confirmation' | 'executed' | 'failed';
  operations: Array<{
    id: string;
    intent: string;
    entities: Record<string, unknown>;
    confidence: number;
    ambiguities: string[];
  }>;
  clarifications: Array<{
    id: string;
    kind: 'product' | 'person' | 'quantity' | 'create_entity';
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
