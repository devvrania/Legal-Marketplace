import { z } from 'zod';

export const createCaseSchema = z.object({
  title: z.string().min(5).max(140),
  category: z.string().min(2).max(60),
  description: z.string().min(20).max(4000)
});

export const caseFiltersSchema = z.object({
  status: z.enum(['open', 'engaged', 'closed', 'cancelled']).optional(),
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().positive().max(50).default(10)
});

export const marketplaceFiltersSchema = z.object({
  category: z.string().min(1).optional(),
  createdSince: z
    .string()
    .datetime()
    .transform((value) => new Date(value))
    .optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(10)
});

