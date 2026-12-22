import { z } from 'zod'

import { isRole } from '@/lib/permissions'

export const emailSchema = z.string().trim().toLowerCase().email('Enter a valid email address.')

export const nameSchema = z
  .string()
  .trim()
  .min(2, 'Name must be at least 2 characters.')
  .max(120, 'Name must be at most 120 characters.')

export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters.')
  .max(72, 'Password must be at most 72 characters.')

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Password is required.'),
})

export const registerSchema = z
  .object({
    name: nameSchema,
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  })

export const profileSchema = z.object({
  name: nameSchema,
  email: emailSchema,
})

export const passwordChangeSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required.'),
    newPassword: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  })

export const roleSchema = z.string().refine(isRole, 'Unknown role.')

export const settingsSchema = z.object({
  siteName: z.string().trim().min(2, 'Site name must be at least 2 characters.').max(80),
  supportEmail: z.union([z.literal(''), emailSchema]),
  allowRegistration: z.enum(['on', 'off']).transform((value) => value === 'on'),
})
