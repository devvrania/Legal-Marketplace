import { CaseStatus } from '@prisma/client';
import { Request, Response } from 'express';
import { asyncHandler } from '../utils/async-handler';
import { createCaseSchema, caseFiltersSchema } from '../schemas/case.schema';
import { createCase, getClientCaseById, getClientCases } from '../services/case.service';
import { AppError } from '../utils/errors';

const toCaseStatus = (status?: string): CaseStatus | undefined => {
  if (!status) return undefined;
  switch (status.toLowerCase()) {
    case 'open':
      return CaseStatus.OPEN;
    case 'engaged':
      return CaseStatus.ENGAGED;
    case 'closed':
      return CaseStatus.CLOSED;
    case 'cancelled':
      return CaseStatus.CANCELLED;
    default:
      return undefined;
  }
};

export const createClientCase = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError('Unauthenticated', { statusCode: 401, code: 'UNAUTHENTICATED' });
  }
  const files = (req.files ?? []) as Express.Multer.File[];
  const payload = createCaseSchema.parse(req.body);
  const caseRecord = await createCase(req.user.sub, payload, files);
  res.status(201).json({ case: caseRecord });
});

export const listClientCases = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError('Unauthenticated', { statusCode: 401, code: 'UNAUTHENTICATED' });
  }
  const parsed = caseFiltersSchema.parse(req.query);
  const result = await getClientCases(req.user.sub, {
    status: toCaseStatus(parsed.status),
    page: parsed.page,
    pageSize: parsed.pageSize
  });
  res.json(result);
});

export const getClientCase = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError('Unauthenticated', { statusCode: 401, code: 'UNAUTHENTICATED' });
  }
  const { caseId } = req.params;
  const caseRecord = await getClientCaseById(req.user.sub, caseId);
  res.json({ case: caseRecord });
});


