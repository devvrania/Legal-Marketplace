import { UserRole } from '@prisma/client';
import { NextFunction, Request, Response } from 'express';
import { AppError } from '../utils/errors';
import { verifyAccessToken } from '../utils/jwt';

export const authenticate =
  (options?: { allowOptional?: boolean }) => (req: Request, _res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      if (options?.allowOptional) {
        return next();
      }
      throw new AppError('Authorization header missing', {
        statusCode: 401,
        code: 'UNAUTHENTICATED'
      });
    }

    const [, token] = authHeader.split(' ');
    if (!token) {
      throw new AppError('Bearer token missing', {
        statusCode: 401,
        code: 'UNAUTHENTICATED'
      });
    }

    const payload = verifyAccessToken(token);
    req.user = {
      sub: payload.sub,
      role: payload.role,
      email: payload.email,
      iat: payload.iat,
      exp: payload.exp
    };
    return next();
  };

export const requireRole = (...roles: UserRole[]) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      throw new AppError('Unauthenticated', { statusCode: 401, code: 'UNAUTHENTICATED' });
    }
    if (!roles.includes(req.user.role)) {
      throw new AppError('Forbidden', { statusCode: 403, code: 'FORBIDDEN' });
    }
    return next();
  };
};


