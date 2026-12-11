import mongoose from 'mongoose';
import { Exchange } from '../models/Exchange.js';
import { ExchangeSession } from '../models/ExchangeSession.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  cancelSessionReminders,
  createSessionReminders,
  notifySessionCounterpart
} from '../services/notification.service.js';
import { isValidMeetingUrl } from '../validators/session.validator.js';

const participantFilter = (userId) => ({
  $or: [{ requester: userId }, { recipient: userId }]
});

const getExchangeForParticipant = async (exchangeId, userId) => {
  if (!mongoose.isValidObjectId(exchangeId)) throw new ApiError(400, 'Invalid exchange ID');
  const exchange = await Exchange.findOne({
    _id: exchangeId,
    ...participantFilter(userId)
  })
    .select('requester recipient offeredSkill requestedSkill status')
    .lean();
  if (!exchange) throw new ApiError(404, 'Exchange not found');
  return exchange;
};

const getSessionForExchange = async (exchangeId, sessionId) => {
  if (!mongoose.isValidObjectId(sessionId)) throw new ApiError(400, 'Invalid session ID');
  const session = await ExchangeSession.findOne({ _id: sessionId, exchange: exchangeId });
  if (!session) throw new ApiError(404, 'Session not found');
  return session;
};

const requireActiveExchange = (exchange) => {
  if (exchange.status !== 'active') throw new ApiError(409, 'This exchange is archived');
};

const formatSession = (session) => ({
  id: String(session._id),
  exchangeId: String(session.exchange),
  createdBy: String(session.createdBy),
  teacherId: String(session.teacher),
  learnerId: String(session.learner),
  title: session.title,
  skill: session.skill,
  description: session.description,
  startsAt: session.startsAt,
  durationMinutes: session.durationMinutes,
  meetingPlatform: session.meetingPlatform,
  meetingUrl: session.meetingUrl,
  status: session.status,
  rescheduledAt: session.rescheduledAt,
  completedAt: session.completedAt,
  cancelledAt: session.cancelledAt,
  cancelReason: session.cancelReason,
  createdAt: session.createdAt,
  updatedAt: session.updatedAt
});

export const listExchangeSessions = asyncHandler(async (req, res) => {
  const exchange = await getExchangeForParticipant(req.params.id, req.user._id);
  const sessions = await ExchangeSession.find({ exchange: exchange._id })
    .sort({ startsAt: 1, createdAt: -1 })
    .lean();

  res.json({
    success: true,
    data: { sessions: sessions.map(formatSession) }
  });
});

export const getExchangeSession = asyncHandler(async (req, res) => {
  const exchange = await getExchangeForParticipant(req.params.id, req.user._id);
  const session = await getSessionForExchange(exchange._id, req.params.sessionId);

  res.json({ success: true, data: { session: formatSession(session) } });
});

export const getExchangeSessionJoinLink = asyncHandler(async (req, res) => {
  const exchange = await getExchangeForParticipant(req.params.id, req.user._id);
  requireActiveExchange(exchange);
  const session = await getSessionForExchange(exchange._id, req.params.sessionId);
  if (!['scheduled', 'rescheduled'].includes(session.status)) {
    throw new ApiError(409, 'The meeting is unavailable for this session');
  }

  res.json({
    success: true,
    data: {
      meetingPlatform: session.meetingPlatform,
      joinUrl: session.meetingUrl
    }
  });
});

export const createExchangeSession = asyncHandler(async (req, res) => {
  const exchange = await getExchangeForParticipant(req.params.id, req.user._id);
  requireActiveExchange(exchange);

  const teacherId = String(req.user._id);
  const learnerId =
    String(exchange.requester) === teacherId ? exchange.recipient : exchange.requester;
  const session = await ExchangeSession.create({
    exchange: exchange._id,
    createdBy: req.user._id,
    teacher: req.user._id,
    learner: learnerId,
    title: req.body.title,
    skill: req.body.skill,
    description: req.body.description,
    startsAt: new Date(req.body.startsAt),
    durationMinutes: req.body.durationMinutes,
    meetingPlatform: req.body.meetingPlatform,
    meetingUrl: req.body.meetingUrl
  });
  await notifySessionCounterpart({
    session,
    actorId: req.user._id,
    type: 'session_scheduled',
    title: 'Online session scheduled',
    body: `An online session was scheduled: ${session.title}.`,
    eventKey: `scheduled:${session.createdAt.getTime()}`
  });
  await createSessionReminders(session);

  res.status(201).json({
    success: true,
    message: 'Online session scheduled',
    data: { session: formatSession(session) }
  });
});

export const rescheduleExchangeSession = asyncHandler(async (req, res) => {
  const exchange = await getExchangeForParticipant(req.params.id, req.user._id);
  requireActiveExchange(exchange);
  const session = await getSessionForExchange(exchange._id, req.params.sessionId);
  if (!['scheduled', 'rescheduled'].includes(session.status)) {
    throw new ApiError(409, 'Only scheduled sessions can be rescheduled');
  }

  const meetingPlatform = req.body.meetingPlatform ?? session.meetingPlatform;
  const meetingUrl = req.body.meetingUrl ?? session.meetingUrl;
  if (!isValidMeetingUrl(meetingPlatform, meetingUrl)) {
    throw new ApiError(400, 'Meeting URL does not match the selected platform');
  }

  session.startsAt = new Date(req.body.startsAt);
  if (req.body.durationMinutes !== undefined) session.durationMinutes = req.body.durationMinutes;
  session.meetingPlatform = meetingPlatform;
  session.meetingUrl = meetingUrl;
  session.status = 'rescheduled';
  session.rescheduledAt = new Date();
  await session.save();
  await cancelSessionReminders(session._id);
  await notifySessionCounterpart({
    session,
    actorId: req.user._id,
    type: 'session_rescheduled',
    title: 'Online session rescheduled',
    body: `An online session was rescheduled: ${session.title}.`,
    eventKey: `rescheduled:${session.rescheduledAt.getTime()}`
  });
  await createSessionReminders(session);

  res.json({
    success: true,
    message: 'Online session rescheduled',
    data: { session: formatSession(session) }
  });
});

export const cancelExchangeSession = asyncHandler(async (req, res) => {
  const exchange = await getExchangeForParticipant(req.params.id, req.user._id);
  requireActiveExchange(exchange);
  const session = await getSessionForExchange(exchange._id, req.params.sessionId);
  if (!['scheduled', 'rescheduled'].includes(session.status)) {
    throw new ApiError(409, 'Only scheduled sessions can be cancelled');
  }

  session.status = 'cancelled';
  session.cancelledAt = new Date();
  session.cancelledBy = req.user._id;
  session.cancelReason = 'participant';
  await session.save();
  await cancelSessionReminders(session._id);
  await notifySessionCounterpart({
    session,
    actorId: req.user._id,
    type: 'session_cancelled',
    title: 'Online session cancelled',
    body: `An online session was cancelled: ${session.title}.`,
    eventKey: `cancelled:${session.cancelledAt.getTime()}`
  });

  res.json({
    success: true,
    message: 'Online session cancelled',
    data: { session: formatSession(session) }
  });
});

export const completeExchangeSession = asyncHandler(async (req, res) => {
  const exchange = await getExchangeForParticipant(req.params.id, req.user._id);
  requireActiveExchange(exchange);
  const session = await getSessionForExchange(exchange._id, req.params.sessionId);
  if (!['scheduled', 'rescheduled'].includes(session.status)) {
    throw new ApiError(409, 'Only scheduled sessions can be marked completed');
  }
  if (session.startsAt > new Date()) {
    throw new ApiError(409, 'A future session cannot be marked completed');
  }

  session.status = 'completed';
  session.completedAt = new Date();
  await session.save();
  await cancelSessionReminders(session._id);

  res.json({
    success: true,
    message: 'Online session marked completed',
    data: { session: formatSession(session) }
  });
});
