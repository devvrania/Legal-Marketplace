import { UserRole } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { prisma } from '../lib/prisma';
import { AppError } from '../utils/errors';
import { signAccessToken, signRefreshToken } from '../utils/jwt';
import { env } from '../config/env';

const SALT_ROUNDS = 12;

export const createUser = async (
  role: UserRole,
  data: {
    email: string;
    password: string;
    firstName?: string;
    lastName?: string;
    jurisdiction?: string;
    registrationId?: string;
  }
) => {
  const existingUser = await prisma.user.findUnique({ where: { email: data.email.toLowerCase() } });
  if (existingUser) {
    throw new AppError('Email already in use', { statusCode: 409, code: 'EMAIL_IN_USE' });
  }

  const passwordHash = await bcrypt.hash(data.password, SALT_ROUNDS);

  const user = await prisma.user.create({
    data: {
      email: data.email.toLowerCase(),
      passwordHash,
      role,
      firstName: data.firstName,
      lastName: data.lastName,
      jurisdiction: data.jurisdiction,
      registrationId: data.registrationId
    }
  });

  return {
    id: user.id,
    email: user.email,
    role: user.role
  };
};

export const loginUser = async (email: string, password: string) => {
  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (!user) {
    throw new AppError('Invalid credentials', { statusCode: 401, code: 'INVALID_CREDENTIALS' });
  }

  const passwordValid = await bcrypt.compare(password, user.passwordHash);
  if (!passwordValid) {
    throw new AppError('Invalid credentials', { statusCode: 401, code: 'INVALID_CREDENTIALS' });
  }

  const { accessToken, refreshToken, refreshTokenId } = await issueTokens(user.id, user.role, user.email);

  return {
    accessToken,
    refreshToken,
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
      firstName: user.firstName,
      lastName: user.lastName
    },
    refreshTokenId
  };
};

export const issueTokens = async (userId: string, role: UserRole, email: string) => {
  const accessToken = signAccessToken({
    sub: userId,
    role,
    email,
    type: 'access'
  });

  const refreshToken = signRefreshToken({
    sub: userId,
    type: 'refresh'
  });

  const refreshTokenRecord = await prisma.refreshToken.create({
    data: {
      token: refreshToken,
      userId,
      expiresAt: new Date(Date.now() + ms(env.JWT_REFRESH_TTL))
    }
  });

  return { accessToken, refreshToken, refreshTokenId: refreshTokenRecord.id };
};

export const rotateRefreshToken = async (token: string) => {
  const refreshTokenRecord = await prisma.refreshToken.findUnique({
    where: { token }
  });

  if (!refreshTokenRecord || refreshTokenRecord.revokedAt) {
    throw new AppError('Refresh token invalid', { statusCode: 401, code: 'INVALID_REFRESH_TOKEN' });
  }

  if (refreshTokenRecord.expiresAt.getTime() < Date.now()) {
    throw new AppError('Refresh token expired', { statusCode: 401, code: 'REFRESH_EXPIRED' });
  }

  const user = await prisma.user.findUnique({ where: { id: refreshTokenRecord.userId } });
  if (!user) {
    throw new AppError('User not found', { statusCode: 404, code: 'USER_NOT_FOUND' });
  }

  await prisma.refreshToken.update({
    where: { id: refreshTokenRecord.id },
    data: { revokedAt: new Date() }
  });

  return issueTokens(user.id, user.role, user.email);
};

export const revokeRefreshToken = async (token: string) => {
  await prisma.refreshToken.updateMany({
    where: { token, revokedAt: null },
    data: { revokedAt: new Date() }
  });
};

const durationPattern = /^(\d+)(ms|s|m|h|d)$/;

export const ms = (duration: string) => {
  const match = durationPattern.exec(duration);
  if (!match) {
    throw new Error(`Invalid duration format: ${duration}`);
  }
  const value = Number(match[1]);
  const unit = match[2];
  switch (unit) {
    case 'ms':
      return value;
    case 's':
      return value * 1000;
    case 'm':
      return value * 60 * 1000;
    case 'h':
      return value * 60 * 60 * 1000;
    case 'd':
      return value * 24 * 60 * 60 * 1000;
    default:
      throw new Error(`Unsupported duration unit: ${unit}`);
  }
};

