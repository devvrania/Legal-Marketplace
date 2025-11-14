import { Router } from 'express';
import { getFileDownloadUrl } from '../controllers/files.controller';
import { authenticate } from '../middleware/auth';

export const filesRouter = Router();

filesRouter.use(authenticate());
filesRouter.get('/:fileId/download-url', getFileDownloadUrl);


