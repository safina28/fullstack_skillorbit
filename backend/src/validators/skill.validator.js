import { z } from 'zod';
import { PROFICIENCY_LEVELS, SKILL_CATEGORIES } from '../constants/skillCatalog.js';

export const addUserSkillSchema = z
  .object({
    skillId: z.string().trim().min(1).optional(),
    name: z.string().trim().min(2, 'Skill name must be at least 2 characters').max(80).optional(),
    category: z.enum(SKILL_CATEGORIES).optional(),
    description: z.string().trim().max(300).optional(),
    type: z.enum(['teach', 'learn']),
    proficiency: z.enum(PROFICIENCY_LEVELS).default('intermediate'),
    notes: z.string().trim().max(240).optional()
  })
  .refine((data) => Boolean(data.skillId || (data.name && data.category)), {
    message: 'Select an existing skill or provide both a skill name and category'
  });

export const updateUserSkillSchema = z
  .object({
    proficiency: z.enum(PROFICIENCY_LEVELS).optional(),
    notes: z.string().trim().max(240).optional()
  })
  .refine((data) => Object.keys(data).length > 0, 'Provide at least one field to update');

export const createConnectionSchema = z.object({
  recipientId: z.string().trim().min(1, 'Recipient student is required'),
  offeredSkill: z.string().trim().max(80).optional().default(''),
  requestedSkill: z.string().trim().max(80).optional().default(''),
  message: z.string().trim().min(5, 'Include a short intro message (at least 5 characters)').max(500)
});

export const updateConnectionSchema = z.object({
  status: z.enum(['accepted', 'declined'])
});

export const contactFormSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().trim().email('Enter a valid email address').max(254).toLowerCase(),
  category: z
    .enum([
      'General Inquiry',
      'Academic & MCA Demo',
      'Feature Feedback',
      'Collaboration',
      'Support',
      'Skill Sharing',
      'Suggestions & Feedback',
      'General Queries',
      'Technical Issues'
    ])
    .default('General Inquiry'),
  subject: z.string().trim().min(3, 'Subject must be at least 3 characters').max(140),
  message: z.string().trim().min(10, 'Message must be at least 10 characters').max(2000)
});
