import { Router } from 'express';
import { getDashboardSummary, getOverview, listStudents } from '../controllers/community.controller.js';
import { requireAuth } from '../middleware/auth.js';

export const communityRouter = Router();

communityRouter.get('/overview', getOverview);
communityRouter.get('/students', listStudents);
communityRouter.get('/matches', requireAuth, getDashboardSummary);
