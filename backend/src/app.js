import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import morgan from 'morgan';
import mongoose from 'mongoose';
import { env } from './config/env.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import { authRouter } from './routes/auth.routes.js';
import { communityRouter } from './routes/community.routes.js';
import { connectionRouter } from './routes/connection.routes.js';
import { contactRouter } from './routes/contact.routes.js';
import { exchangeRouter } from './routes/exchange.routes.js';
import { notificationRouter } from './routes/notification.routes.js';
import { skillRouter } from './routes/skill.routes.js';
import { userRouter } from './routes/user.routes.js';

export const app = express();
app.use(helmet());
app.use(cors({
  origin: env.clientUrls,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json({ limit: '1mb' }));
if (env.nodeEnv !== 'test') app.use(morgan('dev'));

app.get('/health', (_req, res) => {
  const databaseConnected = mongoose.connection.readyState === 1;
  res.status(databaseConnected ? 200 : 503).json({
    success: databaseConnected,
    data: {
      status: databaseConnected ? 'ok' : 'unavailable',
      database: databaseConnected ? 'connected' : 'disconnected'
    }
  });
});
app.use('/api/v1/auth', rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: true, legacyHeaders: false }), authRouter);
app.use('/api/v1/users', userRouter);
app.use('/api/v1/skills', skillRouter);
app.use('/api/v1/community', communityRouter);
app.use('/api/v1/connections', connectionRouter);
app.use('/api/v1/exchanges', exchangeRouter);
app.use('/api/v1/notifications', notificationRouter);
app.use('/api/v1/contact', rateLimit({ windowMs: 15 * 60 * 1000, limit: 15, standardHeaders: true, legacyHeaders: false }), contactRouter);
app.use(notFound);
app.use(errorHandler);
