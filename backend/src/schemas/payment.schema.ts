import { z } from 'zod';

export const acceptQuoteSchema = z.object({
  quoteId: z.string().cuid()
});

export const createCheckoutSessionSchema = z.object({
  successUrl: z.string().url().optional(),
  cancelUrl: z.string().url().optional()
});


