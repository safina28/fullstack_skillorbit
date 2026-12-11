import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../src/models/Notification.js', () => ({
  Notification: { findOne: vi.fn(), findOneAndUpdate: vi.fn(), updateMany: vi.fn() }
}));

import {
  cancelSessionReminders,
  createInAppNotification,
  createSessionReminders,
  notifySessionCounterpart
} from '../src/services/notification.service.js';
import { Notification } from '../src/models/Notification.js';

const exchangeId = '507f1f77bcf86cd799439011';
const teacherId = '507f1f77bcf86cd799439012';
const learnerId = '507f1f77bcf86cd799439013';
const sessionId = '507f1f77bcf86cd799439014';

describe('notification service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Notification.findOneAndUpdate.mockImplementation(async (_filter, update) => ({
      ...update.$setOnInsert
    }));
  });

  it('deduplicates event notifications by their stable key', async () => {
    const notification = {
      recipient: learnerId,
      exchange: exchangeId,
      type: 'session_scheduled',
      title: 'Session scheduled',
      body: 'An online session was scheduled.',
      dedupeKey: 'session:event:learner',
      scheduledFor: new Date(),
      status: 'unread'
    };

    await createInAppNotification(notification);

    expect(Notification.findOneAndUpdate).toHaveBeenCalledWith(
      { dedupeKey: notification.dedupeKey },
      { $setOnInsert: notification },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
  });

  it('notifies the other session participant about an event', async () => {
    const session = {
      _id: sessionId,
      exchange: exchangeId,
      teacher: teacherId,
      learner: learnerId
    };

    await notifySessionCounterpart({
      session,
      actorId: teacherId,
      type: 'session_rescheduled',
      title: 'Session rescheduled',
      body: 'The session time changed.',
      eventKey: 'rescheduled:1'
    });

    expect(Notification.findOneAndUpdate.mock.calls[0][0]).toEqual({
      dedupeKey: `session:${sessionId}:rescheduled:1:${learnerId}`
    });
    expect(Notification.findOneAndUpdate.mock.calls[0][1].$setOnInsert.recipient).toBe(learnerId);
  });

  it('schedules 24-hour and 1-hour reminders for both participants', async () => {
    const now = Date.now();
    const session = {
      _id: sessionId,
      exchange: exchangeId,
      teacher: teacherId,
      learner: learnerId,
      title: 'React walkthrough',
      startsAt: new Date(now + 48 * 60 * 60 * 1000),
      createdAt: new Date(now),
      rescheduledAt: null
    };

    await createSessionReminders(session);

    expect(Notification.findOneAndUpdate).toHaveBeenCalledTimes(4);
    const inserts = Notification.findOneAndUpdate.mock.calls.map((call) => call[1].$setOnInsert);
    expect(inserts.map((item) => item.recipient)).toEqual([
      teacherId,
      learnerId,
      teacherId,
      learnerId
    ]);
    expect(inserts.every((item) => item.status === 'pending')).toBe(true);
    expect(new Set(inserts.map((item) => item.scheduledFor.getTime())).size).toBe(2);
  });

  it('cancels obsolete unread and pending reminders after schedule changes', async () => {
    await cancelSessionReminders(sessionId);

    expect(Notification.updateMany).toHaveBeenCalledWith(
      {
        session: sessionId,
        type: 'session_approaching',
        status: { $in: ['pending', 'unread'] }
      },
      { $set: { status: 'cancelled' } }
    );
  });
});
