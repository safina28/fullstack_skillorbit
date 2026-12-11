import { Router } from 'express';
import { getMe, updateMe } from '../controllers/user.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { updateProfileSchema } from '../validators/auth.validator.js';

export const userRouter = Router();
userRouter.use(requireAuth);
userRouter.get('/me', getMe);
userRouter.put('/me', validate(updateProfileSchema), updateMe);
