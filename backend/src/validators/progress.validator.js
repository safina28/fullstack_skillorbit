import { z } from 'zod';

export const createProgressTopicSchema = z.object({
  track: z.enum(['teaching', 'learning']),
  skill: z.string().trim().min(2).max(80),
  title: z.string().trim().min(3).max(120),
  notes: z.string().trim().max(1000).optional().default('')
});

export const updateProgressTopicSchema = z
  .object({
    title: z.string().trim().min(3).max(120).optional(),
    notes: z.string().trim().max(1000).optional()
  })
  .refine((topic) => Object.keys(topic).length > 0, 'Provide a title or notes update');
