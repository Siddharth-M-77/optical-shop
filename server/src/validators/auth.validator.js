import { z } from 'zod';
import { ROLES } from '../config/constants.js';
import { bool, optionalImage, toUpdateSchema } from './common.js';

const password = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(128)
  .regex(/[A-Za-z]/, 'Password must contain a letter')
  .regex(/\d/, 'Password must contain a number');

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email'),
  password: z.string().min(1, 'Password is required').max(128),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email'),
});

export const resetPasswordSchema = z.object({
  token: z.string().regex(/^[a-f0-9]{64}$/, 'Invalid or expired reset link'),
  password,
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: password,
  })
  .refine((d) => d.currentPassword !== d.newPassword, {
    message: 'New password must be different from the current password',
    path: ['newPassword'],
  });

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  avatar: optionalImage,
});

export const createUserSchema = z.object({
  name: z.string().trim().min(2, 'Name is required').max(80),
  email: z.string().trim().toLowerCase().email('Enter a valid email'),
  password,
  role: z.enum(ROLES).default('editor'),
  isActive: bool.default(true),
  avatar: optionalImage,
});

export const updateUserSchema = toUpdateSchema(createUserSchema).extend({
  // Password is optional on update; empty string means "keep current"
  password: z.preprocess((v) => (v === '' ? undefined : v), password.optional()),
});
