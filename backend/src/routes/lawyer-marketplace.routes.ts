import { UserRole } from '@prisma/client';
import { Router } from 'express';
import { getMarketplaceCase, listMarketplaceCases } from '../controllers/lawyer-marketplace.controller';
import { authenticate, requireRole } from '../middleware/auth';

export const lawyerMarketplaceRouter = Router();

lawyerMarketplaceRouter.use(authenticate(),
    requireRole(UserRole.LAWYER));

lawyerMarketplaceRouter.get('/', listMarketplaceCases);
lawyerMarketplaceRouter.get('/:caseId', getMarketplaceCase);
