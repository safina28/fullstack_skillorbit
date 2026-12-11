import mongoose from 'mongoose';
import { Connection } from '../models/Connection.js';
import { ExchangeSession } from '../models/ExchangeSession.js';
import { User } from '../models/User.js';
import {
  cancelSessionReminders,
  createInAppNotification,
  notifySessionCounterpart
} from '../services/notification.service.js';
import { ensureExchangeForConnection } from '../services/exchange.service.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const userSelect = 'name college course semester availability profileImageUrl avatarPreset';

export const listConnections = asyncHandler(async (req, res) => {
  const myId = req.user._id;
  const rows = await Connection.find({ $or: [{ requester: myId }, { recipient: myId }] })
    .populate('requester', userSelect)
    .populate('recipient', userSelect)
    .sort({ updatedAt: -1 })
    .lean();

  const formatUser = (u) =>
    u
      ? {
          id: String(u._id),
          name: u.name,
          college: u.college,
          course: u.course,
          semester: u.semester,
          availability: u.availability,
          profileImageUrl: u.profileImageUrl,
          avatarPreset: u.avatarPreset
        }
      : null;

  const connections = rows.map((row) => ({
    id: String(row._id),
    direction: String(row.requester?._id) === String(myId) ? 'outgoing' : 'incoming',
    requester: formatUser(row.requester),
    recipient: formatUser(row.recipient),
    offeredSkill: row.offeredSkill,
    requestedSkill: row.requestedSkill,
    message: row.message,
    status: row.status,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt
  }));

  res.json({
    success: true,
    data: { connections }
  });
});

export const createConnection = asyncHandler(async (req, res) => {
  const { recipientId, offeredSkill, requestedSkill, message } = req.body;
  if (!mongoose.isValidObjectId(recipientId)) throw new ApiError(400, 'Invalid recipient student ID');
  if (recipientId === String(req.user._id)) {
    throw new ApiError(400, 'You cannot send a skill exchange request to yourself');
  }

  const recipient = await User.findOne({ _id: recipientId, isActive: true });
  if (!recipient) throw new ApiError(404, 'Student profile not found');

  const existing = await Connection.findOne({
    $or: [
      { requester: req.user._id, recipient: recipient._id },
      { requester: recipient._id, recipient: req.user._id }
    ],
    status: { $in: ['pending', 'accepted'] }
  });

  if (existing) {
    throw new ApiError(
      409,
      existing.status === 'accepted'
        ? 'You are already connected with this student'
        : 'A pending skill exchange request already exists with this student'
    );
  }

  const connection = await Connection.create({
    requester: req.user._id,
    recipient: recipient._id,
    offeredSkill,
    requestedSkill,
    message
  });

  res.status(201).json({
    success: true,
    message: 'Skill exchange request sent',
    data: {
      connection: {
        id: String(connection._id),
        status: connection.status,
        offeredSkill: connection.offeredSkill,
        requestedSkill: connection.requestedSkill,
        message: connection.message
      }
    }
  });
});

export const updateConnectionStatus = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new ApiError(400, 'Invalid connection ID');

  let connection = await Connection.findOneAndUpdate(
    { _id: req.params.id, recipient: req.user._id, status: 'pending' },
    { $set: { status: req.body.status } },
    { new: true, runValidators: true }
  );

  if (!connection) {
    connection = await Connection.findById(req.params.id);
    if (!connection) throw new ApiError(404, 'Connection request not found');
    if (String(connection.recipient) !== String(req.user._id)) {
      throw new ApiError(403, 'Only the recipient can respond to this request');
    }
    if (req.body.status !== 'accepted' || connection.status !== 'accepted') {
      throw new ApiError(400, `This request has already been ${connection.status}`);
    }
  }

  let exchange = null;
  if (connection.status === 'accepted') {
    exchange = await ensureExchangeForConnection(connection, { activate: true });
    await createInAppNotification({
      recipient: connection.requester,
      exchange: exchange._id,
      type: 'exchange_accepted',
      title: 'Exchange request accepted',
      body: 'Your skill exchange request was accepted. Your workspace is ready.',
      dedupeKey: `exchange:${exchange._id}:accepted:${connection.requester}`,
      scheduledFor: new Date(),
      status: 'unread'
    });
  }

  res.json({
    success: true,
    message: req.body.status === 'accepted' ? 'Connection request accepted' : 'Connection request declined',
    data: {
      connection: {
        id: String(connection._id),
        status: connection.status,
        ...(exchange ? { exchangeId: String(exchange._id) } : {})
      }
    }
  });
});

export const deleteConnection = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new ApiError(400, 'Invalid connection ID');

  const connection = await Connection.findById(req.params.id);
  if (!connection) throw new ApiError(404, 'Connection request not found');

  const isParticipant =
    String(connection.requester) === String(req.user._id) ||
    String(connection.recipient) === String(req.user._id);

  if (!isParticipant) throw new ApiError(403, 'You do not have permission to remove this connection');

  let exchange = null;
  let cancelledSessions = 0;
  if (connection.status === 'accepted') {
    exchange = await ensureExchangeForConnection(connection, { archive: true });
    const now = new Date();
    const candidates = await ExchangeSession.find({
      exchange: exchange._id,
      status: { $in: ['scheduled', 'rescheduled'] },
      startsAt: { $gte: now }
    })
      .select('_id exchange teacher learner title status startsAt durationMinutes')
      .lean();
    const cancellationResults = await Promise.all(
      candidates.map(async (candidate) => {
        const session = await ExchangeSession.findOneAndUpdate(
          {
            _id: candidate._id,
            exchange: exchange._id,
            status: { $in: ['scheduled', 'rescheduled'] },
            startsAt: { $gte: now }
          },
          {
            $set: {
              status: 'cancelled',
              cancelledAt: now,
              cancelledBy: null,
              cancelReason: 'exchange_archived'
            }
          },
          { new: true, runValidators: true }
        );
        if (!session) return false;
        await cancelSessionReminders(session._id);
        await notifySessionCounterpart({
          session,
          actorId: req.user._id,
          type: 'session_cancelled',
          title: 'Session cancelled',
          body: 'An upcoming session was cancelled because the exchange was archived.',
          eventKey: `cancelled:${session.cancelledAt.getTime()}`
        });
        return true;
      })
    );
    cancelledSessions = cancellationResults.filter(Boolean).length;
  }

  await connection.deleteOne();
  res.json({
    success: true,
    message: exchange
      ? 'Exchange archived; its history is preserved and future sessions are cancelled'
      : 'Connection removed',
    ...(exchange
      ? { data: { exchangeId: String(exchange._id), cancelledSessions } }
      : {})
  });
});
