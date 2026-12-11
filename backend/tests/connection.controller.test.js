import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../src/models/Connection.js', () => ({
  Connection: { findById: vi.fn(), findOneAndUpdate: vi.fn() }
}));
vi.mock('../src/models/User.js', () => ({ User: { findOne: vi.fn() } }));
vi.mock('../src/models/Exchange.js', () => ({ Exchange: { findOneAndUpdate: vi.fn() } }));
vi.mock('../src/models/ExchangeSession.js', () => ({
  ExchangeSession: { find: vi.fn(), findOneAndUpdate: vi.fn() }
}));
vi.mock('../src/services/notification.service.js', () => ({
  createInAppNotification: vi.fn(),
  cancelSessionReminders: vi.fn(),
  notifySessionCounterpart: vi.fn()
}));

import { deleteConnection, updateConnectionStatus } from '../src/controllers/connection.controller.js';
import { Connection } from '../src/models/Connection.js';
import { Exchange } from '../src/models/Exchange.js';
import { ExchangeSession } from '../src/models/ExchangeSession.js';
import {
  createInAppNotification,
  notifySessionCounterpart
} from '../src/services/notification.service.js';

const connectionId = '507f1f77bcf86cd799439011';
const requesterId = '507f1f77bcf86cd799439012';
const recipientId = '507f1f77bcf86cd799439013';
const exchangeId = '507f1f77bcf86cd799439014';

const makeConnection = (status = 'accepted') => ({
  _id: connectionId,
  requester: requesterId,
  recipient: recipientId,
  offeredSkill: 'React',
  requestedSkill: 'Python',
  status,
  deleteOne: vi.fn().mockResolvedValue({})
});

const makeResponse = () => ({
  statusCode: 200,
  body: null,
  status(code) { this.statusCode = code; return this; },
  json(body) { this.body = body; return this; }
});

describe('connection exchange lifecycle', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('creates an exchange when a request is accepted', async () => {
    Connection.findOneAndUpdate.mockResolvedValue(makeConnection());
    Exchange.findOneAndUpdate.mockResolvedValue({ _id: exchangeId });
    const response = makeResponse();

    await updateConnectionStatus(
      { params: { id: connectionId }, body: { status: 'accepted' }, user: { _id: recipientId } },
      response,
      vi.fn()
    );

    expect(createInAppNotification).toHaveBeenCalledWith(
      expect.objectContaining({
        recipient: requesterId,
        exchange: exchangeId,
        type: 'exchange_accepted'
      })
    );
    expect(Exchange.findOneAndUpdate).toHaveBeenCalledWith(
      { connection: connectionId },
      {
        $setOnInsert: {
          connection: connectionId,
          requester: requesterId,
          recipient: recipientId,
          offeredSkill: 'React',
          requestedSkill: 'Python'
        },
        $set: { status: 'active', archivedAt: null }
      },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    expect(response.body.data.connection.exchangeId).toBe(exchangeId);
  });

  it('returns the existing exchange for a repeated accept instead of duplicating it', async () => {
    const acceptedConnection = makeConnection();
    Connection.findOneAndUpdate.mockResolvedValue(null);
    Connection.findById.mockResolvedValue(acceptedConnection);
    Exchange.findOneAndUpdate.mockResolvedValue({ _id: exchangeId });
    const response = makeResponse();

    await updateConnectionStatus(
      { params: { id: connectionId }, body: { status: 'accepted' }, user: { _id: recipientId } },
      response,
      vi.fn()
    );

    expect(Exchange.findOneAndUpdate).toHaveBeenCalledTimes(1);
    expect(response.body.data.connection.exchangeId).toBe(exchangeId);
  });

  it('does not allow a non-recipient to accept a request', async () => {
    Connection.findOneAndUpdate.mockResolvedValue(null);
    Connection.findById.mockResolvedValue(makeConnection('pending'));
    const next = vi.fn();

    await updateConnectionStatus(
      { params: { id: connectionId }, body: { status: 'accepted' }, user: { _id: requesterId } },
      makeResponse(),
      next
    );

    expect(next.mock.calls[0][0].statusCode).toBe(403);
    expect(Exchange.findOneAndUpdate).not.toHaveBeenCalled();
  });

  it('archives an accepted exchange before removing its connection', async () => {
    const acceptedConnection = makeConnection();
    Connection.findById.mockResolvedValue(acceptedConnection);
    Exchange.findOneAndUpdate.mockResolvedValue({ _id: exchangeId });
    const candidate = {
      _id: '507f1f77bcf86cd799439015',
      exchange: exchangeId,
      teacher: requesterId,
      learner: recipientId,
      title: 'React walkthrough'
    };
    const cancelledAt = new Date();
    ExchangeSession.find.mockReturnValue({
      select: vi.fn().mockReturnThis(),
      lean: vi.fn().mockResolvedValue([candidate])
    });
    ExchangeSession.findOneAndUpdate.mockResolvedValue({ ...candidate, cancelledAt });
    const response = makeResponse();

    await deleteConnection(
      { params: { id: connectionId }, user: { _id: requesterId } },
      response,
      vi.fn()
    );

    expect(Exchange.findOneAndUpdate).toHaveBeenCalledWith(
      { connection: connectionId },
      {
        $setOnInsert: {
          connection: connectionId,
          requester: requesterId,
          recipient: recipientId,
          offeredSkill: 'React',
          requestedSkill: 'Python'
        },
        $set: { status: 'archived', archivedAt: expect.any(Date) }
      },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    expect(acceptedConnection.deleteOne).toHaveBeenCalled();
    expect(ExchangeSession.findOneAndUpdate).toHaveBeenCalledWith(
      {
        _id: candidate._id,
        exchange: exchangeId,
        status: { $in: ['scheduled', 'rescheduled'] },
        startsAt: { $gte: expect.any(Date) }
      },
      {
        $set: {
          status: 'cancelled',
          cancelledAt: expect.any(Date),
          cancelledBy: null,
          cancelReason: 'exchange_archived'
        }
      },
      { new: true, runValidators: true }
    );
    expect(notifySessionCounterpart).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'session_cancelled', session: expect.any(Object) })
    );
    expect(response.body.data.cancelledSessions).toBe(1);
    expect(response.body.data.exchangeId).toBe(exchangeId);
  });
});
