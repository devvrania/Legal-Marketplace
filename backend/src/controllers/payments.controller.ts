import { Request, Response } from 'express';
import Stripe from 'stripe';
import { asyncHandler } from '../utils/async-handler';
import { createCheckoutSession, handleStripeEvent } from '../services/payment.service';
import { AppError } from '../utils/errors';
import { createCheckoutSessionSchema } from '../schemas/payment.schema';
import { env } from '../config/env';
import { stripe } from '../payments/stripe';

export const checkoutSession = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError('Unauthenticated', { statusCode: 401, code: 'UNAUTHENTICATED' });
  }

  const { caseId, quoteId } = req.params;
  const overrides = createCheckoutSessionSchema.parse(req.body);

  const session = await createCheckoutSession(req.user.sub, caseId, quoteId, overrides);
  res.status(201).json(session);
});

export const stripeWebhook = async (req: Request, res: Response) => {
  const signature = req.headers['stripe-signature'];
  if (!signature) {
    throw new AppError('Missing Stripe signature', { statusCode: 400, code: 'MISSING_SIGNATURE' });
  }

  let event: Stripe.Event;
  try {
    const rawBody = req.body as Buffer;
    event = stripe.webhooks.constructEvent(rawBody, signature, env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    throw new AppError(`Webhook signature verification failed: ${(err as Error).message}`, {
      statusCode: 400,
      code: 'INVALID_SIGNATURE'
    });
  }

  await handleStripeEvent(event);
  res.status(200).json({ received: true });
};

