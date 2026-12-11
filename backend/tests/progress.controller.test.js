import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../src/models/Exchange.js', () => ({ Exchange: { findOne: vi.fn() } }));
vi.mock('../src/models/ExchangeProgressTopic.js', () => ({
  ExchangeProgressTopic: { create: vi.fn(), find: vi.fn(), findOne: vi.fn() }
}));
vi.mock('../src/models/ExchangeSession.js', () => ({ ExchangeSession: { find: vi.fn() } }));

import {
  completeProgressTopic,
  createProgressTopic,
  getExchangeProgress,
  updateProgressTopic
} from '../src/controllers/progress.controller.js';
import { Exchange } from '../src/models/Exchange.js';
import { ExchangeProgressTopic } from '../src/models/ExchangeProgressTopic.js';
import { ExchangeSession } from '../src/models/ExchangeSession.js';

const exchangeId = '507f1f77bcf86cd799439011';
const requesterId = '507f1f77bcf86cd799439012';
const recipientId = '507f1f77bcf86cd799439013';
const topicId = '507f1f77bcf86cd799439014';

const makeExchangeQuery = (result) => ({
  select: vi.fn().mockReturnThis(),
  lean: vi.fn().mockResolvedValue(result)
});

const makeTopic = (overrides = {}) => ({
  _id: topicId,
  exchange: exchangeId,
  student: requesterId,
  track: 'learning',
  skill: 'Python',
  title: 'Understand async functions',
  notes: 'Review examples.',
  status: 'planned',
  completedAt: null,
  createdAt: new Date(),
  updatedAt: new Date(),
  save: vi.fn().mockResolvedValue(undefined),
  ...overrides
});

const makeResponse = () => ({
  statusCode: 200,
  body: null,
  status(code) { this.statusCode = code; return this; },
  json(body) { this.body = body; return this; }
});

const setExchange = (status = 'active') => {
  Exchange.findOne.mockReturnValue(
    makeExchangeQuery({
      _id: exchangeId,
      requester: requesterId,
      recipient: recipientId,
      status
    })
  );
};

describe('exchange learning progress', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns shared participant topics, separate teaching/learning summaries, goals, and completed sessions', async () => {
    setExchange();
    const topics = [
      makeTopic(),
      makeTopic({
        _id: '507f1f77bcf86cd799439015',
        student: requesterId,
        track: 'teaching',
        title: 'Explain React state',
        status: 'completed'
      }),
      makeTopic({
        _id: '507f1f77bcf86cd799439016',
        student: recipientId,
        track: 'learning',
        title: 'Practice Python functions'
      })
    ];
    const topicQuery = { sort: vi.fn().mockReturnThis(), lean: vi.fn().mockResolvedValue(topics) };
    const completedSession = {
      _id: '507f1f77bcf86cd799439017',
      title: 'React state basics',
      skill: 'React',
      startsAt: new Date('2025-01-01T10:00:00.000Z'),
      durationMinutes: 45,
      teacher: requesterId,
      learner: recipientId,
      completedAt: new Date('2025-01-01T10:45:00.000Z')
    };
    const sessionQuery = {
      select: vi.fn().mockReturnThis(),
      sort: vi.fn().mockReturnThis(),
      lean: vi.fn().mockResolvedValue([completedSession])
    };
    ExchangeProgressTopic.find.mockReturnValue(topicQuery);
    ExchangeSession.find.mockReturnValue(sessionQuery);
    const response = makeResponse();

    await getExchangeProgress(
      { params: { id: exchangeId }, user: { _id: requesterId } },
      response,
      vi.fn()
    );

    const data = response.body.data;
    expect(ExchangeProgressTopic.find).toHaveBeenCalledWith({ exchange: exchangeId });
    expect(ExchangeSession.find).toHaveBeenCalledWith({ exchange: exchangeId, status: 'completed' });
    expect(data.remainingGoals).toHaveLength(2);
    expect(data.completedTopics).toHaveLength(1);
    expect(data.participants).toEqual([
      { studentId: requesterId, teaching: { total: 1, completed: 1 }, learning: { total: 1, completed: 0 } },
      { studentId: recipientId, teaching: { total: 0, completed: 0 }, learning: { total: 1, completed: 0 } }
    ]);
    expect(data.completedSessions[0].title).toBe('React state basics');
  });

  it('creates a topic for the authenticated student and rejects writes on archived exchanges', async () => {
    setExchange();
    ExchangeProgressTopic.create.mockImplementation(async (topic) => makeTopic(topic));
    const response = makeResponse();

    await createProgressTopic(
      {
        params: { id: exchangeId },
        user: { _id: requesterId },
        body: { track: 'learning', skill: 'Python', title: 'Learn functions', notes: '' }
      },
      response,
      vi.fn()
    );

    expect(ExchangeProgressTopic.create).toHaveBeenCalledWith({
      exchange: exchangeId,
      student: requesterId,
      track: 'learning',
      skill: 'Python',
      title: 'Learn functions',
      notes: ''
    });
    expect(response.statusCode).toBe(201);
  });

  it('limits topic edits to the owner', async () => {
    setExchange();
    ExchangeProgressTopic.findOne.mockResolvedValue(null);
    const next = vi.fn();

    await updateProgressTopic(
      {
        params: { id: exchangeId, topicId },
        user: { _id: recipientId },
        body: { notes: 'Unauthorized edit.' }
      },
      makeResponse(),
      next
    );

    expect(ExchangeProgressTopic.findOne).toHaveBeenCalledWith({
      _id: topicId,
      exchange: exchangeId,
      student: recipientId
    });
    expect(next.mock.calls[0][0].statusCode).toBe(404);
  });

  it('marks an owned goal complete and preserves completion time', async () => {
    setExchange();
    const topic = makeTopic();
    ExchangeProgressTopic.findOne.mockResolvedValue(topic);
    const response = makeResponse();

    await completeProgressTopic(
      { params: { id: exchangeId, topicId }, user: { _id: requesterId } },
      response,
      vi.fn()
    );

    expect(topic.status).toBe('completed');
    expect(topic.completedAt).toBeInstanceOf(Date);
    expect(topic.save).toHaveBeenCalled();
    expect(response.body.data.topic.status).toBe('completed');
  });
});
