import { Router } from 'express';
import {
  addMySkill,
  deleteMySkill,
  getMySkills,
  getSkillBySlug,
  listSkills,
  updateMySkill
} from '../controllers/skill.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { addUserSkillSchema, updateUserSkillSchema } from '../validators/skill.validator.js';

export const skillRouter = Router();

skillRouter.get('/', listSkills);
skillRouter.get('/me', requireAuth, getMySkills);
skillRouter.post('/me', requireAuth, validate(addUserSkillSchema), addMySkill);
skillRouter.patch('/me/:id', requireAuth, validate(updateUserSkillSchema), updateMySkill);
skillRouter.delete('/me/:id', requireAuth, deleteMySkill);
skillRouter.get('/:slug', getSkillBySlug);
