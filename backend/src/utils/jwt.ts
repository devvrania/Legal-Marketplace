import jwt, { Secret, SignOptions } from 'jsonwebtoken';
import { UserRole } from '@prisma/client';
import { env } from '../config/env';
import { AppError } from './errors';

export interface AccessTokenPayload {
  sub: string;
  role: UserRole;
  email: string;
  type: 'access';
}

export interface RefreshTokenPayload {
  sub: string;
  type: 'refresh';
}

export const signAccessToken = (payload: AccessTokenPayload): string => {
  const secret: Secret = env.JWT_ACCESS_SECRET; // ensure this is a non-empty string
  const options: SignOptions = {
    expiresIn: env.JWT_ACCESS_TTL as SignOptions['expiresIn'],
  };

  return jwt.sign(payload, secret, options);
};

export const verifyAccessToken = (token: string): AccessTokenPayload => {
  try {
    const secret: Secret = env.JWT_ACCESS_SECRET;
    return jwt.verify(token, secret) as AccessTokenPayload & jwt.JwtPayload;
  } catch {
    throw new AppError('Invalid access token', {
      statusCode: 401,
      code: 'INVALID_TOKEN',
    });
  }
};

export const signRefreshToken = (payload: RefreshTokenPayload): string => {
  const secret: Secret = env.JWT_REFRESH_SECRET;
  const options: SignOptions = {
    expiresIn: env.JWT_REFRESH_TTL as SignOptions['expiresIn'],
  };

  return jwt.sign(payload, secret, options);
};

export const verifyRefreshToken = (token: string) => {
  try {
    return jwt.verify(token, env.JWT_REFRESH_SECRET) as RefreshTokenPayload & jwt.JwtPayload;
  } catch (error) {
    throw new AppError('Invalid refresh token', { statusCode: 401, code: 'INVALID_REFRESH_TOKEN' });
  }
};


