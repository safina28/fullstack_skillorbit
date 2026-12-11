import mongoose from 'mongoose';
import { Exchange } from '../models/Exchange.js';
import { ExchangeProgressTopic } from '../models/ExchangeProgressTopic.js';
import { ExchangeSession } from '../models/ExchangeSession.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const participantFilter = (userId) => ({
  $or: [{ requester: userId }, { recipient: userId }]
});

const getExchangeForParticipant = async (exchangeId, userId) => {
  if (!mongoose.isValidObjectId(exchangeId)) throw new ApiError(400, 'Invalid exchange ID');
  const exchange = await Exchange.findOne({
    _id: exchangeId,
    ...participantFilter(userId)
  })
    .select('requester recipient status')
    .lean();
  if (!exchange) throw new ApiError(404, 'Exchange not found');
  return exchange;
};

const requireActiveExchange = (exchange) => {
  if (exchange.status !== 'active') throw new ApiError(409, 'This exchange is archived');
};

const formatTopic = (topic) => ({
  id: String(topic._id),
  exchangeId: String(topic.exchange),
  studentId: String(topic.student),
  track: topic.track,
  skill: topic.skill,
  title: topic.title,
  notes: topic.notes,
  status: topic.status,
  completedAt: topic.completedAt,
  createdAt: topic.createdAt,
  updatedAt: topic.updatedAt
});

const getOwnedTopic = async (exchangeId, studentId, topicId) => {
  if (!mongoose.isValidObjectId(topicId)) throw new ApiError(400, 'Invalid progress topic ID');
  const topic = await ExchangeProgressTopic.findOne({
    _id: topicId,
    exchange: exchangeId,
    student: studentId
  });
  if (!topic) throw new ApiError(404, 'Progress topic not found');
  return topic;
};

export const getExchangeProgress = asyncHandler(async (req, res) => {
  const exchange = await getExchangeForParticipant(req.params.id, req.user._id);
  const [topics, completedSessions] = await Promise.all([
    ExchangeProgressTopic.find({ exchange: exchange._id }).sort({ createdAt: 1 }).lean(),
    ExchangeSession.find({ exchange: exchange._id, status: 'completed' })
      .select('title skill startsAt durationMinutes teacher learner completedAt')
      .sort({ startsAt: -1 })
      .lean()
  ]);
  const formattedTopics = topics.map(formatTopic);
  const participantIds = [String(exchange.requester), String(exchange.recipient)];
  const participants = participantIds.map((studentId) => {
    const ownTopics = formattedTopics.filter((topic) => topic.studentId === studentId);
    const summarize = (track) => {
      const tracked = ownTopics.filter((topic) => topic.track === track);
      return {
        total: tracked.length,
        completed: tracked.filter((topic) => topic.status === 'completed').length
      };
    };
    return {
      studentId,
      teaching: summarize('teaching'),
      learning: summarize('learning')
    };
  });

  res.json({
    success: true,
    data: {
      topics: formattedTopics,
      remainingGoals: formattedTopics.filter((topic) => topic.status === 'planned'),
      completedTopics: formattedTopics.filter((topic) => topic.status === 'completed'),
      participants,
      completedSessions: completedSessions.map((session) => ({
        id: String(session._id),
        title: session.title,
        skill: session.skill,
        startsAt: session.startsAt,
        durationMinutes: session.durationMinutes,
        teacherId: String(session.teacher),
        learnerId: String(session.learner),
        completedAt: session.completedAt
      }))
    }
  });
});

export const createProgressTopic = asyncHandler(async (req, res) => {
  const exchange = await getExchangeForParticipant(req.params.id, req.user._id);
  requireActiveExchange(exchange);
  const topic = await ExchangeProgressTopic.create({
    exchange: exchange._id,
    student: req.user._id,
    track: req.body.track,
    skill: req.body.skill,
    title: req.body.title,
    notes: req.body.notes
  });

  res.status(201).json({
    success: true,
    message: 'Learning topic added',
    data: { topic: formatTopic(topic) }
  });
});

export const updateProgressTopic = asyncHandler(async (req, res) => {
  const exchange = await getExchangeForParticipant(req.params.id, req.user._id);
  requireActiveExchange(exchange);
  const topic = await getOwnedTopic(exchange._id, req.user._id, req.params.topicId);
  if (topic.status === 'completed') {
    throw new ApiError(409, 'Completed progress topics cannot be edited');
  }

  if (req.body.title !== undefined) topic.title = req.body.title;
  if (req.body.notes !== undefined) topic.notes = req.body.notes;
  await topic.save();

  res.json({ success: true, data: { topic: formatTopic(topic) } });
});

export const completeProgressTopic = asyncHandler(async (req, res) => {
  const exchange = await getExchangeForParticipant(req.params.id, req.user._id);
  requireActiveExchange(exchange);
  const topic = await getOwnedTopic(exchange._id, req.user._id, req.params.topicId);
  if (topic.status !== 'completed') {
    topic.status = 'completed';
    topic.completedAt = new Date();
    await topic.save();
  }

  res.json({ success: true, data: { topic: formatTopic(topic) } });
});
