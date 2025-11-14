import { Request, Response } from 'express';
import { asyncHandler } from '../utils/async-handler';
import { AppError } from '../utils/errors';
import { getSignedCaseFileUrl } from '../services/file.service';

export const getFileDownloadUrl = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError('Unauthenticated', { statusCode: 401, code: 'UNAUTHENTICATED' });
  }

  const { fileId } = req.params;
  const result = await getSignedCaseFileUrl(fileId, req.user.sub);
  res.json(result);
});


