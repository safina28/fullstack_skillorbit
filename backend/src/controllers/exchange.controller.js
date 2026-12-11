import mongoose from 'mongoose';
import { Connection } from '../models/Connection.js';
import { Exchange } from '../models/Exchange.js';
import { ensureExchangeForConnection } from '../services/exchange.service.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const participantProfileFields =
  'name college course semester bio availability profileImageUrl avatarPreset';

const exchangeFilter = (userId) => ({
  $or: [{ requester: userId }, { recipient: userId }]
});

const formatStudent = (student) =>
  student
    ? {
        id: String(student._id),
        name: student.name,
        college: student.college,
        course: student.course,
        semester: student.semester,
        bio: student.bio ?? '',
        availability: student.availability ?? '',
        profileImageUrl: student.profileImageUrl ?? '',
        avatarPreset: student.avatarPreset ?? 'auto'
      }
    : null;

const formatExchange = (exchange) => ({
  id: String(exchange._id),
  connectionId: String(exchange.connection),
  status: exchange.status,
  requester: formatStudent(exchange.requester),
  recipient: formatStudent(exchange.recipient),
  skills: {
    offeredByRequester: exchange.offeredSkill,
    requestedByRequester: exchange.requestedSkill
  },
  createdAt: exchange.createdAt,
  updatedAt: exchange.updatedAt,
  archivedAt: exchange.archivedAt
});

export const listExchanges = asyncHandler(async (req, res) => {
  const acceptedConnections = await Connection.find({
    ...exchangeFilter(req.user._id),
    status: 'accepted'
  }).lean();

  await Promise.all(acceptedConnections.map((connection) => ensureExchangeForConnection(connection)));

  const exchanges = await Exchange.find(exchangeFilter(req.user._id))
    .populate('requester', participantProfileFields)
    .populate('recipient', participantProfileFields)
    .sort({ updatedAt: -1 })
    .lean();

  res.json({
    success: true,
    data: { exchanges: exchanges.map(formatExchange) }
  });
});

export const getExchange = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new ApiError(400, 'Invalid exchange ID');

  const exchange = await Exchange.findOne({
    _id: req.params.id,
    ...exchangeFilter(req.user._id)
  })
    .populate('requester', participantProfileFields)
    .populate('recipient', participantProfileFields)
    .lean();

  if (!exchange) throw new ApiError(404, 'Exchange not found');

  res.json({
    success: true,
    data: { exchange: formatExchange(exchange) }
  });
});
