import { Router } from 'express';
import {
  createConnection,
  deleteConnection,
  listConnections,
  updateConnectionStatus
} from '../controllers/connection.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createConnectionSchema, updateConnectionSchema } from '../validators/skill.validator.js';

export const connectionRouter = Router();

connectionRouter.use(requireAuth);
connectionRouter.get('/', listConnections);
connectionRouter.post('/', validate(createConnectionSchema), createConnection);
connectionRouter.patch('/:id', validate(updateConnectionSchema), updateConnectionStatus);
connectionRouter.delete('/:id', deleteConnection);
