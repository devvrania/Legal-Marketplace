import { z } from 'zod';

const passwordSchema = z
  .string()
  .min(8)
  // .regex(/[A-Z]/, 'Must contain uppercase letter')
  .regex(/[a-z]/, 'Must contain lowercase letter')
  // .regex(/[0-9]/, 'Must contain number')
  // .regex(/[^A-Za-z0-9]/, 'Must contain special character');

export const signupClientSchema = z.object({
  email: z.string().email(),
  password: passwordSchema,
  firstName: z.string().min(1).max(50).optional(),
  lastName: z.string().min(1).max(50).optional()
});

export const signupLawyerSchema = z.object({
  email: z.string().email(),
  password: passwordSchema,
  firstName: z.string().min(1).max(50).optional(),
  lastName: z.string().min(1).max(50).optional(),
  jurisdiction: z.string().min(2).max(120).optional(),
  registrationId: z.string().min(2).max(120).optional()
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8)
});

export const refreshSchema = z.object({
  refreshToken: z.string().min(32)
});


