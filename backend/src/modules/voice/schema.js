import { z } from 'zod';

export const VOICE_INTENTS = [
  'stock_in',
  'sale',
  'stock_query',
  'add_product',
  'khata_credit',
  'khata_payment',
  'supplier_payment',
  'balance_query',
  'expense_add',
  'attendance_mark',
  'salary_query',
  'report_query',
  'reorder_suggestion',
];

export const READ_ONLY_INTENTS = new Set([
  'stock_query',
  'balance_query',
  'salary_query',
  'report_query',
  'reorder_suggestion',
]);

export const operationSchema = z.object({
  intent: z.enum(VOICE_INTENTS),
  entities: z
    .object({
      product: z.string().nullable().optional(),
      qty: z.union([z.number(), z.string()]).nullable().optional(),
      unit: z.string().nullable().optional(),
      person: z.string().nullable().optional(),
      amount: z.union([z.number(), z.string()]).nullable().optional(),
      date: z.string().nullable().optional(),
      paymentMode: z.enum(['cash', 'upi', 'credit']).nullable().optional(),
    })
    .default({}),
  confidence: z.number().min(0).max(1),
  ambiguities: z.array(z.string()).default([]),
});

export const llmInterpretationSchema = z.object({
  operations: z.array(operationSchema).min(1),
});
