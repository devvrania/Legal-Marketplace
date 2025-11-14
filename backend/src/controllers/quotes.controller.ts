import { QuoteStatus } from '@prisma/client';
import { Request, Response } from 'express';
import { asyncHandler } from '../utils/async-handler';
import { upsertQuoteSchema, quoteStatusFilterSchema } from '../schemas/quote.schema';
import { listLawyerQuotes, upsertQuote } from '../services/quote.service';
import { AppError } from '../utils/errors';
import { getCaseForEngagedLawyer } from '../services/case.service';

const toQuoteStatus = (status?: string): QuoteStatus | undefined => {
  if (!status) return undefined;
  switch (status.toLowerCase()) {
    case 'proposed':
      return QuoteStatus.PROPOSED;
    case 'accepted':
      return QuoteStatus.ACCEPTED;
    case 'rejected':
      return QuoteStatus.REJECTED;
    default:
      return undefined;
  }
};

export const submitQuote = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError('Unauthenticated', { statusCode: 401, code: 'UNAUTHENTICATED' });
  }

  const { caseId } = req.params;
  const payload = upsertQuoteSchema.parse(req.body);

  const quote = await upsertQuote(caseId, req.user.sub, payload);

  res.status(201).json({ quote });
});

export const listMyQuotes = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError('Unauthenticated', { statusCode: 401, code: 'UNAUTHENTICATED' });
  }

  const parsed = quoteStatusFilterSchema.parse(req.query);
  const result = await listLawyerQuotes(req.user.sub, {
    status: toQuoteStatus(parsed.status),
    page: parsed.page,
    pageSize: parsed.pageSize
  });

  res.json(result);
});

export const getEngagedCase = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError('Unauthenticated', { statusCode: 401, code: 'UNAUTHENTICATED' });
  }

  const { caseId } = req.params;
  const caseRecord = await getCaseForEngagedLawyer(caseId, req.user.sub);
  res.json({ case: caseRecord });
});

