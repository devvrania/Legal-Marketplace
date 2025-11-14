import { CaseStatus, PaymentStatus, QuoteStatus } from '@prisma/client';
import Stripe from 'stripe';
import { prisma } from '../lib/prisma';
import { AppError } from '../utils/errors';
import { stripe } from '../payments/stripe';
import { env } from '../config/env';

export const createCheckoutSession = async (
  clientId: string,
  caseId: string,
  quoteId: string,
  overrides?: {
    successUrl?: string;
    cancelUrl?: string;
  }
) => {
  return prisma.$transaction(async (tx: any) => {
    const caseRecord = await tx.case.findUnique({
      where: { id: caseId },
      include: {
        client: true
      }
    });

    if (!caseRecord) {
      throw new AppError('Case not found', { statusCode: 404, code: 'CASE_NOT_FOUND' });
    }

    if (caseRecord.clientId !== clientId) {
      throw new AppError('Unauthorized', { statusCode: 403, code: 'FORBIDDEN' });
    }

    if (caseRecord.status !== CaseStatus.OPEN) {
      throw new AppError('Case is not open for payment', {
        statusCode: 409,
        code: 'CASE_NOT_OPEN'
      });
    }

    const quote = await tx.quote.findUnique({
      where: { id: quoteId }
    });

    if (!quote || quote.caseId !== caseId) {
      throw new AppError('Quote not found', { statusCode: 404, code: 'QUOTE_NOT_FOUND' });
    }

    if (quote.status !== QuoteStatus.PROPOSED) {
      throw new AppError('Quote not available for payment', {
        statusCode: 409,
        code: 'QUOTE_NOT_PAYABLE'
      });
    }

    const existingPayment = await tx.payment.findFirst({
      where: {
        quoteId,
        status: PaymentStatus.PENDING
      }
    });

    if (existingPayment) {
      const session = await stripe.checkout.sessions.retrieve(existingPayment.stripeSessionId);
      if (!session.url) {
        throw new AppError('Existing checkout session unavailable', {
          statusCode: 409,
          code: 'CHECKOUT_SESSION_UNAVAILABLE'
        });
      }
      return {
        checkoutUrl: session.url,
        sessionId: existingPayment.stripeSessionId
      };
    }

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      customer_email: caseRecord.client.email,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: quote.currency,
            unit_amount: quote.amountCents,
            product_data: {
              name: `Legal services for case ${caseRecord.title}`,
              metadata: {
                caseId,
                quoteId
              }
            }
          }
        }
      ],
      metadata: {
        caseId,
        quoteId,
        clientId
      },
      success_url: overrides?.successUrl ?? env.STRIPE_SUCCESS_URL,
      cancel_url: overrides?.cancelUrl ?? env.STRIPE_CANCEL_URL
    });

    await tx.payment.create({
      data: {
        stripeSessionId: session.id,
        amountCents: quote.amountCents,
        currency: quote.currency,
        status: PaymentStatus.PENDING,
        caseId,
        quoteId
      }
    });

    if (!session.url) {
      throw new AppError('Checkout session missing URL', {
        statusCode: 500,
        code: 'CHECKOUT_SESSION_ERROR'
      });
    }

    return {
      checkoutUrl: session.url,
      sessionId: session.id
    };
  });
};

export const handleStripeEvent = async (event: Stripe.Event) => {
  switch (event.type) {
    case 'checkout.session.completed':
      await handleCheckoutCompleted(event.data.object as Stripe.Checkout.Session);
      break;
    case 'checkout.session.async_payment_failed':
    case 'checkout.session.expired':
      await handleCheckoutFailed(event.data.object as Stripe.Checkout.Session);
      break;
    default:
      break;
  }
};

const handleCheckoutCompleted = async (session: Stripe.Checkout.Session) => {
  const paymentRecord = await prisma.payment.findUnique({
    where: { stripeSessionId: session.id },
    include: {
      quote: {
        include: {
          case: true
        }
      }
    }
  });

  if (!paymentRecord) {
    return;
  }

  if (paymentRecord.status === PaymentStatus.SUCCEEDED) {
    return;
  }

  if (!session.amount_total || session.amount_total !== paymentRecord.amountCents) {
    throw new AppError('Mismatched payment amount', {
      statusCode: 400,
      code: 'PAYMENT_AMOUNT_MISMATCH'
    });
  }

  await prisma.$transaction(async (tx: any) => {
    const caseRecord = await tx.case.findUnique({
      where: { id: paymentRecord.caseId },
      include: {
        quotes: true
      }
    });

    if (!caseRecord) {
      throw new AppError('Case not found during payment completion', {
        statusCode: 404,
        code: 'CASE_NOT_FOUND'
      });
    }

    if (caseRecord.clientId !== paymentRecord.quote.case.clientId) {
      throw new AppError('Payment client mismatch', {
        statusCode: 403,
        code: 'PAYMENT_CLIENT_MISMATCH'
      });
    }

    if (caseRecord.status !== CaseStatus.OPEN) {
      // Idempotency: payment might be retried after acceptance
      await tx.payment.update({
        where: { id: paymentRecord.id },
        data: {
          status: PaymentStatus.SUCCEEDED,
          stripePaymentId: (session.payment_intent as string | null) ?? undefined
        }
      });
      return;
    }

    const quote = caseRecord.quotes.find((q: any) => q.id === paymentRecord.quoteId);
    if (!quote) {
      throw new AppError('Quote not found during payment completion', {
        statusCode: 404,
        code: 'QUOTE_NOT_FOUND'
      });
    }

    await tx.payment.update({
      where: { id: paymentRecord.id },
      data: {
        status: PaymentStatus.SUCCEEDED,
        stripePaymentId: (session.payment_intent as string | null) ?? undefined
      }
    });

    await tx.quote.update({
      where: { id: quote.id },
      data: { status: QuoteStatus.ACCEPTED }
    });

    const rejectIds = caseRecord.quotes.filter((q: any) => q.id !== quote.id).map((q: any) => q.id);
    if (rejectIds.length) {
      await tx.quote.updateMany({
        where: { id: { in: rejectIds } },
        data: { status: QuoteStatus.REJECTED }
      });
    }

    await tx.case.update({
      where: { id: caseRecord.id },
      data: {
        status: CaseStatus.ENGAGED,
        engagedQuoteId: quote.id
      }
    });
  });
};

const handleCheckoutFailed = async (session: Stripe.Checkout.Session) => {
  await prisma.payment.updateMany({
    where: { stripeSessionId: session.id },
    data: {
      status: PaymentStatus.FAILED
    }
  });
};

