import { UserRole } from '@prisma/client';
import { Router } from 'express';
import { getEngagedCase, listMyQuotes, submitQuote } from '../controllers/quotes.controller';
import { authenticate, requireRole } from '../middleware/auth';

export const quotesRouter = Router();

quotesRouter.use(authenticate(), requireRole(UserRole.LAWYER));

quotesRouter.post('/cases/:caseId', submitQuote);
quotesRouter.get('/my', listMyQuotes);
quotesRouter.get('/cases/:caseId/engaged', getEngagedCase);


