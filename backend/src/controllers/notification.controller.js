import mongoose from 'mongoose';
import { ExchangeSession } from '../models/ExchangeSession.js';
import { Notification } from '../models/Notification.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const formatNotification = (notification) => ({
  id: String(notification._id),
  exchangeId: String(notification.exchange),
  sessionId: notification.session ? String(notification.session) : null,
  messageId: notification.relatedMessage ? String(notification.relatedMessage) : null,
  type: notification.type,
  title: notification.title,
  body: notification.body,
  scheduledFor: notification.scheduledFor,
  status: notification.status,
  readAt: notification.readAt,
  createdAt: notification.createdAt
});

export const listNotifications = asyncHandler(async (req, res) => {
  const limit = req.query.limit === undefined ? 50 : Number(req.query.limit);
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    throw new ApiError(400, 'Notification limit must be between 1 and 100');
  }

  const now = new Date();
  await Notification.updateMany(
    {
      recipient: req.user._id,
      type: { $ne: 'session_approaching' },
      status: 'pending',
      scheduledFor: { $lte: now }
    },
    { $set: { status: 'unread' } }
  );
  const dueReminders = await Notification.find({
    recipient: req.user._id,
    type: 'session_approaching',
    status: 'pending',
    scheduledFor: { $lte: now }
  })
    .select('_id session')
    .lean();
  await Promise.all(
    dueReminders.map(async (reminder) => {
      const session = reminder.session
        ? await ExchangeSession.findOne({
            _id: reminder.session,
            status: { $in: ['scheduled', 'rescheduled'] }
          })
            .select('startsAt durationMinutes')
            .lean()
        : null;
      const isStillUpcoming =
        session &&
        session.startsAt.getTime() + session.durationMinutes * 60 * 1000 > now.getTime();
      await Notification.updateOne(
        { _id: reminder._id, recipient: req.user._id, status: 'pending' },
        { $set: { status: isStillUpcoming ? 'unread' : 'cancelled' } }
      );
    })
  );

  const [notifications, unreadCount] = await Promise.all([
    Notification.find({
      recipient: req.user._id,
      status: { $in: ['unread', 'read'] },
      scheduledFor: { $lte: now }
    })
      .sort({ createdAt: -1, _id: -1 })
      .limit(limit)
      .lean(),
    Notification.countDocuments({ recipient: req.user._id, status: 'unread' })
  ]);

  res.json({
    success: true,
    data: {
      notifications: notifications.map(formatNotification),
      unreadCount
    }
  });
});

export const markNotificationRead = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new ApiError(400, 'Invalid notification ID');
  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.id, recipient: req.user._id, status: 'unread' },
    { $set: { status: 'read', readAt: new Date() } },
    { new: true }
  );

  if (notification) {
    res.json({ success: true, data: { notification: formatNotification(notification) } });
    return;
  }

  const existing = await Notification.findOne({ _id: req.params.id, recipient: req.user._id });
  if (!existing || existing.status === 'pending' || existing.status === 'cancelled') {
    throw new ApiError(404, 'Notification not found');
  }

  res.json({ success: true, data: { notification: formatNotification(existing) } });
});

export const markAllNotificationsRead = asyncHandler(async (req, res) => {
  const result = await Notification.updateMany(
    { recipient: req.user._id, status: 'unread' },
    { $set: { status: 'read', readAt: new Date() } }
  );

  res.json({ success: true, data: { markedRead: result.modifiedCount } });
});
