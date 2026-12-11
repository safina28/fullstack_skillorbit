import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../src/models/ExchangeSession.js', () => ({ ExchangeSession: { findOne: vi.fn() } }));
vi.mock('../src/models/Notification.js', () => ({
  Notification: {
    countDocuments: vi.fn(),
    find: vi.fn(),
    findOne: vi.fn(),
    findOneAndUpdate: vi.fn(),
    updateMany: vi.fn(),
    updateOne: vi.fn()
  }
}));

import {
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead
} from '../src/controllers/notification.controller.js';
import { ExchangeSession } from '../src/models/ExchangeSession.js';
import { Notification } from '../src/models/Notification.js';

const userId = '507f1f77bcf86cd799439011';
const notificationId = '507f1f77bcf86cd799439012';
const sessionId = '507f1f77bcf86cd799439013';

const makeResponse = () => ({
  statusCode: 200,
  body: null,
  status(code) { this.statusCode = code; return this; },
  json(body) { this.body = body; return this; }
});

const makeQuery = (result) => ({
  select: vi.fn().mockReturnThis(),
  sort: vi.fn().mockReturnThis(),
  limit: vi.fn().mockReturnThis(),
  lean: vi.fn().mockResolvedValue(result)
});

describe('in-app notifications', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('activates due reminders only while their session is still upcoming', async () => {
    const reminder = { _id: notificationId, session: sessionId };
    const dueReminderQuery = makeQuery([reminder]);
    const notification = {
      _id: notificationId,
      exchange: '507f1f77bcf86cd799439014',
      session: sessionId,
      relatedMessage: null,
      type: 'session_approaching',
      title: 'Session approaching',
      body: 'Upcoming online session: React walkthrough.',
      scheduledFor: new Date(),
      status: 'unread',
      readAt: null,
      createdAt: new Date()
    };
    const listQuery = makeQuery([notification]);
    const sessionQuery = makeQuery({
      startsAt: new Date(Date.now() + 10 * 60 * 1000),
      durationMinutes: 45
    });
    Notification.find.mockReturnValueOnce(dueReminderQuery).mockReturnValueOnce(listQuery);
    Notification.countDocuments.mockResolvedValue(1);
    ExchangeSession.findOne.mockReturnValue(sessionQuery);
    const response = makeResponse();

    await listNotifications({ query: {}, user: { _id: userId } }, response, vi.fn());

    expect(ExchangeSession.findOne).toHaveBeenCalledWith({
      _id: sessionId,
      status: { $in: ['scheduled', 'rescheduled'] }
    });
    expect(Notification.updateOne).toHaveBeenCalledWith(
      { _id: notificationId, recipient: userId, status: 'pending' },
      { $set: { status: 'unread' } }
    );
    expect(response.body.data.unreadCount).toBe(1);
    expect(response.body.data.notifications[0].id).toBe(notificationId);
  });

  it('does not allow a user to mark another user’s notification as read', async () => {
    Notification.findOneAndUpdate.mockResolvedValue(null);
    Notification.findOne.mockResolvedValue(null);
    const next = vi.fn();

    await markNotificationRead(
      { params: { id: notificationId }, user: { _id: userId } },
      makeResponse(),
      next
    );

    expect(Notification.findOne).toHaveBeenCalledWith({ _id: notificationId, recipient: userId });
    expect(next.mock.calls[0][0].statusCode).toBe(404);
  });

  it('marks only the authenticated user’s unread notifications as read', async () => {
    Notification.updateMany.mockResolvedValue({ modifiedCount: 3 });
    const response = makeResponse();

    await markAllNotificationsRead({ user: { _id: userId } }, response, vi.fn());

    expect(Notification.updateMany).toHaveBeenCalledWith(
      { recipient: userId, status: 'unread' },
      { $set: { status: 'read', readAt: expect.any(Date) } }
    );
    expect(response.body.data.markedRead).toBe(3);
  });
});
