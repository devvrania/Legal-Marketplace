import { UserRole } from '@prisma/client';
import { Request, Response } from 'express';
import { asyncHandler } from '../utils/async-handler';
import {
  loginSchema,
  refreshSchema,
  signupClientSchema,
  signupLawyerSchema
} from '../schemas/auth.schema';
import { createUser, loginUser, revokeRefreshToken, rotateRefreshToken } from '../services/auth.service';
import { AppError } from '../utils/errors';

export const signupClient = asyncHandler(async (req: Request, res: Response) => {
  const payload = signupClientSchema.parse(req.body);
  const user = await createUser(UserRole.CLIENT, payload);
  res.status(201).json({ user });
});

export const signupLawyer = asyncHandler(async (req: Request, res: Response) => {
  const payload = signupLawyerSchema.parse(req.body);
  const user = await createUser(UserRole.LAWYER, payload);
  res.status(201).json({ user });
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const payload = loginSchema.parse(req.body);
  const result = await loginUser(payload.email, payload.password);
  res.json(result);
});

export const refreshToken = asyncHandler(async (req: Request, res: Response) => {
  const { refreshToken: incomingToken } = refreshSchema.parse(req.body);
  const rotated = await rotateRefreshToken(incomingToken);
  res.json(rotated);
});

export const logout = asyncHandler(async (req: Request, res: Response) => {
  const { refreshToken: incomingToken } = refreshSchema.parse(req.body);
  if (!incomingToken) {
    throw new AppError('Refresh token required', { statusCode: 400, code: 'REFRESH_REQUIRED' });
  }
  await revokeRefreshToken(incomingToken);
  res.status(204).send();
});

export const me = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError('Unauthenticated', { statusCode: 401, code: 'UNAUTHENTICATED' });
  }

  res.json({
    user: req.user
  });
});

