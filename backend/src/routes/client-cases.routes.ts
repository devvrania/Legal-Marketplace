import { UserRole } from '@prisma/client';
import { Router } from 'express';
import { createClientCase, getClientCase, listClientCases } from '../controllers/client-cases.controller';
import { authenticate, requireRole } from '../middleware/auth';
import { uploadCaseFiles } from '../middleware/uploads';
import multer from 'multer';
import { AppError } from '../utils/errors';

export const clientCasesRouter = Router();

clientCasesRouter.use(authenticate(),
  requireRole(UserRole.CLIENT));

clientCasesRouter.get('/', listClientCases);
clientCasesRouter.get('/:caseId', getClientCase);
clientCasesRouter.post('/', (req, res, next) => {
  uploadCaseFiles(req, res, (err) => {
    if (err) {
      if (err instanceof multer.MulterError) {
        return next(
          new AppError(err.message, {
            statusCode: 400,
            code: 'FILE_UPLOAD_ERROR'
          })
        );
      }
      return next(
        new AppError((err as Error).message, {
          statusCode: 400,
          code: 'FILE_UPLOAD_ERROR'
        })
      );
    }
    return next();
  });
}, createClientCase);
