import { PrismaClient, UserRole } from '@prisma/client';
import { Router } from 'express';
import { checkoutSession } from '../controllers/payments.controller';
import { authenticate, requireRole } from '../middleware/auth';

export const paymentRouter = Router();

const prisma = new PrismaClient();

paymentRouter.post(
  '/cases/:caseId/quotes/:quoteId/checkout-session',
  authenticate(),
  requireRole(UserRole.CLIENT),
  checkoutSession
);


