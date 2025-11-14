/* eslint-disable @typescript-eslint/naming-convention */
import { UserRole } from '@prisma/client';

declare global {
  namespace Express {
    interface UserJwt {
      sub: string;
      role: UserRole;
      email: string;
      iat?: number;
      exp?: number;
    }

    interface Request {
      user?: UserJwt;
      requestId?: string;
    }
  }
}

export {};


