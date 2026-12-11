import { z } from 'zod';

const email = z.string().trim().email('Enter a valid email address').max(254).toLowerCase();
const password = z.string().min(8, 'Password must be at least 8 characters').max(128);

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email,
  password: password.regex(/[A-Za-z]/, 'Password must include a letter').regex(/\d/, 'Password must include a number'),
  college: z.string().trim().min(2).max(160),
  course: z.string().trim().min(2).max(100),
  semester: z.coerce.number().int().min(1).max(12)
});

export const loginSchema = z.object({ email, password: z.string().min(1, 'Password is required').max(128) });

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  college: z.string().trim().min(2).max(160).optional(),
  course: z.string().trim().min(2).max(100).optional(),
  semester: z.coerce.number().int().min(1).max(12).optional(),
  bio: z.string().trim().max(500).optional(),
  availability: z.string().trim().max(100).optional(),
  profileImageUrl: z.string().trim().url().or(z.literal('')).optional(),
  avatarPreset: z.enum(['auto', 'aanya', 'rohan', 'priya', 'orbit-violet', 'orbit-cyan', 'orbit-peach']).optional()
}).refine((body) => Object.keys(body).length > 0, 'Provide at least one field to update');
