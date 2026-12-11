import { Router } from 'express';
import { submitContactMessage } from '../controllers/contact.controller.js';
import { validate } from '../middleware/validate.js';
import { contactFormSchema } from '../validators/skill.validator.js';

export const contactRouter = Router();

contactRouter.post('/', validate(contactFormSchema), submitContactMessage);
