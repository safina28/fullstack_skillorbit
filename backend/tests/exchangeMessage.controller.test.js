import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../src/models/Exchange.js', () => ({ Exchange: { findOne: vi.fn() } }));
vi.mock('../src/models/ExchangeMessage.js', () => ({
  ExchangeMessage: { create: vi.fn(), find: vi.fn(), findOne: vi.fn(), updateMany: vi.fn() }
}));
vi.mock('../src/services/notification.service.js', () => ({ createInAppNotification: vi.fn() }));

import {
  listExchangeMessages,
  markExchangeMessagesRead,
  sendExchangeMessage
} from '../src/controllers/exchangeMessage.controller.js';
import { Exchange } from '../src/models/Exchange.js';
import { ExchangeMessage } from '../src/models/ExchangeMessage.js';
import { createInAppNotification } from '../src/services/notification.service.js';

const exchangeId = '507f1f77bcf86cd799439011';
const requesterId = '507f1f77bcf86cd799439012';
const recipientId = '507f1f77bcf86cd799439013';
const messageId = '507f1f77bcf86cd799439014';

const makeExchangeQuery = (result) => ({
  select: vi.fn().mockReturnThis(),
  lean: vi.fn().mockResolvedValue(result)
});

const makeResponse = () => ({
  statusCode: 200,
  body: null,
  status(code) { this.statusCode = code; return this; },
  json(body) { this.body = body; return this; }
});

describe('exchange messages', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('only reads messages when the user is an exchange participant', async () => {
    Exchange.findOne.mockReturnValue(makeExchangeQuery(null));
    const next = vi.fn();

    await listExchangeMessages(
      { params: { id: exchangeId }, query: {}, user: { _id: recipientId } },
      makeResponse(),
      next
    );

    expect(Exchange.findOne).toHaveBeenCalledWith({
      _id: exchangeId,
      $or: [{ requester: recipientId }, { recipient: recipientId }]
    });
    expect(next.mock.calls[0][0].statusCode).toBe(404);
    expect(ExchangeMessage.find).not.toHaveBeenCalled();
  });

  it('returns message history in chronological order with a cursor for older pages', async () => {
    const newest = {
      _id: messageId,
      exchange: exchangeId,
      sender: requesterId,
      recipient: recipientId,
      content: 'Newest',
      links: [],
      createdAt: new Date('2025-03-03T00:00:00.000Z'),
      readAt: null
    };
    const older = {
      ...newest,
      _id: recipientId,
      content: 'Older',
      createdAt: new Date('2025-03-02T00:00:00.000Z')
    };
    const oldest = {
      ...newest,
      _id: requesterId,
      content: 'Oldest',
      createdAt: new Date('2025-03-01T00:00:00.000Z')
    };
    const query = {
      sort: vi.fn().mockReturnThis(),
      limit: vi.fn().mockReturnThis(),
      lean: vi.fn().mockResolvedValue([newest, older, oldest])
    };
    Exchange.findOne.mockReturnValue(makeExchangeQuery({
      _id: exchangeId,
      requester: requesterId,
      recipient: recipientId,
      status: 'active'
    }));
    ExchangeMessage.find.mockReturnValue(query);
    const response = makeResponse();

    await listExchangeMessages(
      { params: { id: exchangeId }, query: { limit: '2' }, user: { _id: requesterId } },
      response,
      vi.fn()
    );

    expect(query.limit).toHaveBeenCalledWith(3);
    expect(response.body.data.messages.map((message) => message.content)).toEqual(['Older', 'Newest']);
    expect(response.body.data.nextCursor).toBe(older._id);
  });

  it('sends a message to the other exchange participant', async () => {
    const exchange = { _id: exchangeId, requester: requesterId, recipient: recipientId, status: 'active' };
    const savedMessage = {
      _id: messageId,
      exchange: exchangeId,
      sender: requesterId,
      recipient: recipientId,
      content: 'Here are the notes.',
      links: [],
      createdAt: new Date(),
      readAt: null
    };
    Exchange.findOne.mockReturnValue(makeExchangeQuery(exchange));
    ExchangeMessage.create.mockResolvedValue(savedMessage);
    const response = makeResponse();

    await sendExchangeMessage(
      {
        params: { id: exchangeId },
        body: { content: 'Here are the notes.', links: [] },
        user: { _id: requesterId }
      },
      response,
      vi.fn()
    );

    expect(ExchangeMessage.create).toHaveBeenCalledWith({
      exchange: exchangeId,
      sender: requesterId,
      recipient: recipientId,
      content: 'Here are the notes.',
      links: []
    });
    expect(response.statusCode).toBe(201);
    expect(response.body.data.message).toMatchObject({
      id: messageId,
      senderId: requesterId,
      recipientId,
      readAt: null
    });
    expect(createInAppNotification).toHaveBeenCalledWith(
      expect.objectContaining({
        recipient: recipientId,
        relatedMessage: messageId,
        type: 'new_message'
      })
    );
  });

  it('marks only unread messages addressed to the current participant as read', async () => {
    Exchange.findOne.mockReturnValue(
      makeExchangeQuery({ _id: exchangeId, requester: requesterId, recipient: recipientId, status: 'active' })
    );
    ExchangeMessage.updateMany.mockResolvedValue({ modifiedCount: 2 });
    const response = makeResponse();

    await markExchangeMessagesRead(
      { params: { id: exchangeId }, user: { _id: recipientId } },
      response,
      vi.fn()
    );

    expect(ExchangeMessage.updateMany).toHaveBeenCalledWith(
      { exchange: exchangeId, recipient: recipientId, readAt: null },
      { $set: { readAt: expect.any(Date) } }
    );
    expect(response.body.data.markedRead).toBe(2);
  });

  it('prevents new messages in archived exchanges', async () => {
    Exchange.findOne.mockReturnValue(
      makeExchangeQuery({ _id: exchangeId, requester: requesterId, recipient: recipientId, status: 'archived' })
    );
    const next = vi.fn();

    await sendExchangeMessage(
      { params: { id: exchangeId }, body: { content: 'Hello', links: [] }, user: { _id: requesterId } },
      makeResponse(),
      next
    );

    expect(next.mock.calls[0][0].statusCode).toBe(409);
    expect(ExchangeMessage.create).not.toHaveBeenCalled();
  });
});
