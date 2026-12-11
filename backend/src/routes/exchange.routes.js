import { Router } from 'express';
import {
  cancelExchangeSession,
  completeExchangeSession,
  createExchangeSession,
  getExchangeSession,
  getExchangeSessionJoinLink,
  listExchangeSessions,
  rescheduleExchangeSession
} from '../controllers/session.controller.js';
import { getExchange, listExchanges } from '../controllers/exchange.controller.js';
import {
  completeProgressTopic,
  createProgressTopic,
  getExchangeProgress,
  updateProgressTopic
} from '../controllers/progress.controller.js';
import {
  listExchangeMessages,
  markExchangeMessagesRead,
  sendExchangeMessage
} from '../controllers/exchangeMessage.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createExchangeMessageSchema } from '../validators/exchange.validator.js';
import { createSessionSchema, rescheduleSessionSchema } from '../validators/session.validator.js';
import { createProgressTopicSchema, updateProgressTopicSchema } from '../validators/progress.validator.js';

export const exchangeRouter = Router();

exchangeRouter.use(requireAuth);
exchangeRouter.get('/', listExchanges);
exchangeRouter.get('/:id/messages', listExchangeMessages);
exchangeRouter.post('/:id/messages', validate(createExchangeMessageSchema), sendExchangeMessage);
exchangeRouter.patch('/:id/messages/read', markExchangeMessagesRead);
exchangeRouter.get('/:id/sessions', listExchangeSessions);
exchangeRouter.post('/:id/sessions', validate(createSessionSchema), createExchangeSession);
exchangeRouter.get('/:id/sessions/:sessionId/join', getExchangeSessionJoinLink);
exchangeRouter.get('/:id/sessions/:sessionId', getExchangeSession);
exchangeRouter.patch(
  '/:id/sessions/:sessionId/reschedule',
  validate(rescheduleSessionSchema),
  rescheduleExchangeSession
);
exchangeRouter.patch('/:id/sessions/:sessionId/cancel', cancelExchangeSession);
exchangeRouter.patch('/:id/sessions/:sessionId/complete', completeExchangeSession);
exchangeRouter.get('/:id/progress', getExchangeProgress);
exchangeRouter.post('/:id/progress/topics', validate(createProgressTopicSchema), createProgressTopic);
exchangeRouter.patch(
  '/:id/progress/topics/:topicId',
  validate(updateProgressTopicSchema),
  updateProgressTopic
);
exchangeRouter.patch('/:id/progress/topics/:topicId/complete', completeProgressTopic);
exchangeRouter.get('/:id', getExchange);
