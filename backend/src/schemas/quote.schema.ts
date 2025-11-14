import { z } from 'zod';

export const upsertQuoteSchema = z.object({
  amountCents: z.number().int().positive().gte(5_000).lte(500_000_00),
  expectedDays: z.number().int().positive().lte(365),
  note: z.string().max(2000).optional()
});

export const quoteStatusFilterSchema = z.object({
  status: z.enum(['proposed', 'accepted', 'rejected']).optional(),
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().positive().max(50).default(10)
});


