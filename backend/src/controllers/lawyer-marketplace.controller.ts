import { Request, Response } from 'express';
import { asyncHandler } from '../utils/async-handler';
import { marketplaceFiltersSchema } from '../schemas/case.schema';
import { getMarketplaceCaseById, getMarketplaceCases } from '../services/case.service';

export const listMarketplaceCases = asyncHandler(async (req: Request, res: Response) => {
  const parsed = marketplaceFiltersSchema.parse(req.query);
  const result = await getMarketplaceCases({
    category: parsed.category,
    createdSince: parsed.createdSince,
    page: parsed.page,
    pageSize: parsed.pageSize
  });
  res.json(result);
});

export const getMarketplaceCase = asyncHandler(async (req: Request, res: Response) => {
  const { caseId } = req.params;
  const caseRecord = await getMarketplaceCaseById(caseId);
  res.json({ case: caseRecord });
});


