import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../src/models/Exchange.js', () => ({ Exchange: { findOne: vi.fn() } }));
vi.mock('../src/models/ExchangeSession.js', () => ({
  ExchangeSession: { create: vi.fn(), find: vi.fn(), findOne: vi.fn() }
}));
vi.mock('../src/services/notification.service.js', () => ({
  cancelSessionReminders: vi.fn(),
  createSessionReminders: vi.fn(),
  notifySessionCounterpart: vi.fn()
}));

import {
  cancelExchangeSession,
  completeExchangeSession,
  createExchangeSession,
  getExchangeSessionJoinLink,
  listExchangeSessions,
  rescheduleExchangeSession
} from '../src/controllers/session.controller.js';
import { Exchange } from '../src/models/Exchange.js';
import { ExchangeSession } from '../src/models/ExchangeSession.js';
import {
  cancelSessionReminders,
  createSessionReminders,
  notifySessionCounterpart
} from '../src/services/notification.service.js';

const exchangeId = '507f1f77bcf86cd799439011';
const requesterId = '507f1f77bcf86cd799439012';
const recipientId = '507f1f77bcf86cd799439013';
const sessionId = '507f1f77bcf86cd799439014';

const makeExchangeQuery = (result) => ({
  select: vi.fn().mockReturnThis(),
  lean: vi.fn().mockResolvedValue(result)
});

const makeSession = (overrides = {}) => ({
  _id: sessionId,
  exchange: exchangeId,
  createdBy: requesterId,
  teacher: requesterId,
  learner: recipientId,
  title: 'React walkthrough',
  skill: 'React',
  description: '',
  startsAt: new Date(Date.now() + 60 * 60 * 1000),
  durationMinutes: 60,
  meetingPlatform: 'google_meet',
  meetingUrl: 'https://meet.google.com/abc-defg-hij',
  status: 'scheduled',
  rescheduledAt: null,
  completedAt: null,
  cancelledAt: null,
  cancelledBy: null,
  cancelReason: null,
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
      offeredSkill: 'React',
      requestedSkill: 'Python',
      status
    })
  );
};

describe('online exchange sessions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('creates a participant-only session with the scheduler as teacher', async () => {
    setExchange();
    const startsAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();
    ExchangeSession.create.mockImplementation(async (session) =>
      makeSession({ ...session, startsAt: new Date(session.startsAt) })
    );
    const response = makeResponse();

    await createExchangeSession(
      {
        params: { id: exchangeId },
        user: { _id: requesterId },
        body: {
          title: 'React walkthrough',
          skill: 'React',
          description: '',
          startsAt,
          durationMinutes: 60,
          meetingPlatform: 'google_meet',
          meetingUrl: 'https://meet.google.com/abc-defg-hij'
        }
      },
      response,
      vi.fn()
    );

    expect(notifySessionCounterpart).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'session_scheduled', actorId: requesterId })
    );
    expect(createSessionReminders).toHaveBeenCalled();
    expect(Exchange.findOne).toHaveBeenCalledWith({
      _id: exchangeId,
      $or: [{ requester: requesterId }, { recipient: requesterId }]
    });
    expect(ExchangeSession.create).toHaveBeenCalledWith(
      expect.objectContaining({
        exchange: exchangeId,
        createdBy: requesterId,
        teacher: requesterId,
        learner: recipientId,
        meetingUrl: 'https://meet.google.com/abc-defg-hij'
      })
    );
    expect(response.statusCode).toBe(201);
  });

  it('does not expose sessions to users outside the exchange', async () => {
    Exchange.findOne.mockReturnValue(makeExchangeQuery(null));
    const next = vi.fn();

    await listExchangeSessions(
      { params: { id: exchangeId }, user: { _id: '507f1f77bcf86cd799439015' } },
      makeResponse(),
      next
    );

    expect(next.mock.calls[0][0].statusCode).toBe(404);
    expect(ExchangeSession.find).not.toHaveBeenCalled();
  });

  it('returns only the existing meeting URL for a participant and scheduled session', async () => {
    setExchange();
    ExchangeSession.findOne.mockResolvedValue(makeSession());
    const response = makeResponse();

    await getExchangeSessionJoinLink(
      { params: { id: exchangeId, sessionId }, user: { _id: recipientId } },
      response,
      vi.fn()
    );

    expect(response.body.data).toEqual({
      meetingPlatform: 'google_meet',
      joinUrl: 'https://meet.google.com/abc-defg-hij'
    });
  });

  it('does not provide join links for completed sessions', async () => {
    setExchange();
    ExchangeSession.findOne.mockResolvedValue(makeSession({ status: 'completed' }));
    const next = vi.fn();

    await getExchangeSessionJoinLink(
      { params: { id: exchangeId, sessionId }, user: { _id: requesterId } },
      makeResponse(),
      next
    );

    expect(next.mock.calls[0][0].statusCode).toBe(409);
  });

  it('records reschedules and validates platform changes against the meeting URL', async () => {
    setExchange();
    const session = makeSession();
    ExchangeSession.findOne.mockResolvedValue(session);
    const response = makeResponse();

    await rescheduleExchangeSession(
      {
        params: { id: exchangeId, sessionId },
        user: { _id: recipientId },
        body: {
          startsAt: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
          meetingPlatform: 'zoom',
          meetingUrl: 'https://zoom.us/j/123456789'
        }
      },
      response,
      vi.fn()
    );

    expect(session.status).toBe('rescheduled');
    expect(session.meetingPlatform).toBe('zoom');
    expect(session.save).toHaveBeenCalled();
    expect(cancelSessionReminders).toHaveBeenCalledWith(sessionId);
    expect(notifySessionCounterpart).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'session_rescheduled' })
    );
    expect(response.body.data.session.meetingUrl).toBe('https://zoom.us/j/123456789');
  });

  it('records who cancelled a scheduled session', async () => {
    setExchange();
    const session = makeSession();
    ExchangeSession.findOne.mockResolvedValue(session);
    const response = makeResponse();

    await cancelExchangeSession(
      { params: { id: exchangeId, sessionId }, user: { _id: recipientId } },
      response,
      vi.fn()
    );

    expect(session.status).toBe('cancelled');
    expect(session.cancelledBy).toBe(recipientId);
    expect(session.cancelReason).toBe('participant');
    expect(session.save).toHaveBeenCalled();
    expect(cancelSessionReminders).toHaveBeenCalledWith(sessionId);
    expect(notifySessionCounterpart).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'session_cancelled' })
    );
  });

  it('prevents marking a future session as completed', async () => {
    setExchange();
    ExchangeSession.findOne.mockResolvedValue(makeSession());
    const next = vi.fn();

    await completeExchangeSession(
      { params: { id: exchangeId, sessionId }, user: { _id: requesterId } },
      makeResponse(),
      next
    );

    expect(next.mock.calls[0][0].statusCode).toBe(409);
  });

  it('marks a past scheduled session as completed', async () => {
    setExchange();
    const session = makeSession({ startsAt: new Date(Date.now() - 60 * 60 * 1000) });
    ExchangeSession.findOne.mockResolvedValue(session);
    const response = makeResponse();

    await completeExchangeSession(
      { params: { id: exchangeId, sessionId }, user: { _id: requesterId } },
      response,
      vi.fn()
    );

    expect(session.status).toBe('completed');
    expect(session.completedAt).toBeInstanceOf(Date);
    expect(session.save).toHaveBeenCalled();
    expect(cancelSessionReminders).toHaveBeenCalledWith(sessionId);
    expect(response.body.data.session.status).toBe('completed');
  });
});
