import { Notification } from '../models/Notification.js';

const reminderOffsets = [
  { minutes: 1440, label: '24-hour' },
  { minutes: 60, label: '1-hour' }
];

export const createInAppNotification = async (notification) => {
  try {
    return await Notification.findOneAndUpdate(
      { dedupeKey: notification.dedupeKey },
      { $setOnInsert: notification },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
  } catch (error) {
    if (error?.code !== 11000) throw error;
    const existing = await Notification.findOne({ dedupeKey: notification.dedupeKey });
    if (!existing) throw error;
    return existing;
  }
};

export const notifySessionCounterpart = async ({
  session,
  actorId,
  type,
  title,
  body,
  eventKey,
  scheduledFor = new Date()
}) => {
  const recipientId =
    String(session.teacher) === String(actorId) ? session.learner : session.teacher;
  return createInAppNotification({
    recipient: recipientId,
    exchange: session.exchange,
    session: session._id,
    type,
    title,
    body,
    dedupeKey: `session:${session._id}:${eventKey}:${recipientId}`,
    scheduledFor,
    status: scheduledFor > new Date() ? 'pending' : 'unread'
  });
};

export const createSessionReminders = async (session) => {
  const participants = [session.teacher, session.learner];
  const revision = session.rescheduledAt?.getTime() ?? session.createdAt.getTime();
  const now = new Date();
  let offsets = reminderOffsets.filter(
    ({ minutes }) => session.startsAt.getTime() - minutes * 60 * 1000 > now.getTime()
  );
  if (!offsets.length && session.startsAt > now) {
    offsets = [{ minutes: 60, label: '1-hour' }];
  }

  const notifications = offsets.flatMap(({ minutes, label }) => {
    const plannedTime = new Date(session.startsAt.getTime() - minutes * 60 * 1000);
    const scheduledFor = plannedTime > now ? plannedTime : now;
    return participants.map((recipient) =>
      createInAppNotification({
        recipient,
        exchange: session.exchange,
        session: session._id,
        type: 'session_approaching',
        title: 'Session approaching',
        body: `Upcoming online session: ${session.title}.`,
        dedupeKey: `session:${session._id}:reminder:${revision}:${label}:${recipient}`,
        scheduledFor,
        status: 'pending'
      })
    );
  });

  await Promise.all(notifications);
};

export const cancelSessionReminders = async (sessionId) =>
  Notification.updateMany(
    {
      session: sessionId,
      type: 'session_approaching',
      status: { $in: ['pending', 'unread'] }
    },
    { $set: { status: 'cancelled' } }
  );
