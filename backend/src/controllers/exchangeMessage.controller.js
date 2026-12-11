import mongoose from 'mongoose';
import { Exchange } from '../models/Exchange.js';
import { ExchangeMessage } from '../models/ExchangeMessage.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { createInAppNotification } from '../services/notification.service.js';

const exchangeParticipantsFilter = (userId) => ({
  $or: [{ requester: userId }, { recipient: userId }]
});

const getExchangeForParticipant = async (exchangeId, userId) => {
  if (!mongoose.isValidObjectId(exchangeId)) throw new ApiError(400, 'Invalid exchange ID');

  const exchange = await Exchange.findOne({
    _id: exchangeId,
    ...exchangeParticipantsFilter(userId)
  })
    .select('requester recipient status')
    .lean();

  if (!exchange) throw new ApiError(404, 'Exchange not found');
  return exchange;
};

const formatMessage = (message) => ({
  id: String(message._id),
  exchangeId: String(message.exchange),
  senderId: String(message.sender),
  recipientId: String(message.recipient),
  content: message.content,
  links: message.links,
  createdAt: message.createdAt,
  readAt: message.readAt
});

export const listExchangeMessages = asyncHandler(async (req, res) => {
  const exchange = await getExchangeForParticipant(req.params.id, req.user._id);
  const limitValue = req.query.limit === undefined ? 50 : Number(req.query.limit);
  if (!Number.isInteger(limitValue) || limitValue < 1 || limitValue > 100) {
    throw new ApiError(400, 'Message limit must be between 1 and 100');
  }

  const filter = { exchange: exchange._id };
  if (req.query.cursor !== undefined) {
    if (!mongoose.isValidObjectId(req.query.cursor)) throw new ApiError(400, 'Invalid message cursor');
    const cursor = await ExchangeMessage.findOne({
      _id: req.query.cursor,
      exchange: exchange._id
    })
      .select('_id createdAt')
      .lean();
    if (!cursor) throw new ApiError(400, 'Invalid message cursor');

    filter.$or = [
      { createdAt: { $lt: cursor.createdAt } },
      { createdAt: cursor.createdAt, _id: { $lt: cursor._id } }
    ];
  }

  const rows = await ExchangeMessage.find(filter)
    .sort({ createdAt: -1, _id: -1 })
    .limit(limitValue + 1)
    .lean();
  const hasMore = rows.length > limitValue;
  const messages = rows.slice(0, limitValue).reverse();

  res.json({
    success: true,
    data: {
      messages: messages.map(formatMessage),
      nextCursor: hasMore ? String(messages[0]._id) : null
    }
  });
});

export const sendExchangeMessage = asyncHandler(async (req, res) => {
  const exchange = await getExchangeForParticipant(req.params.id, req.user._id);
  if (exchange.status !== 'active') throw new ApiError(409, 'This exchange is archived');

  const senderId = String(req.user._id);
  const recipientId =
    String(exchange.requester) === senderId ? exchange.recipient : exchange.requester;
  const message = await ExchangeMessage.create({
    exchange: exchange._id,
    sender: req.user._id,
    recipient: recipientId,
    content: req.body.content,
    links: req.body.links
  });
  await createInAppNotification({
    recipient: recipientId,
    exchange: exchange._id,
    relatedMessage: message._id,
    type: 'new_message',
    title: 'New exchange message',
    body: 'You have a new message in your exchange workspace.',
    dedupeKey: `message:${message._id}:${recipientId}`,
    scheduledFor: new Date(),
    status: 'unread'
  });

  res.status(201).json({
    success: true,
    message: 'Message sent',
    data: { message: formatMessage(message) }
  });
});

export const markExchangeMessagesRead = asyncHandler(async (req, res) => {
  const exchange = await getExchangeForParticipant(req.params.id, req.user._id);
  const readAt = new Date();
  const result = await ExchangeMessage.updateMany(
    { exchange: exchange._id, recipient: req.user._id, readAt: null },
    { $set: { readAt } }
  );

  res.json({
    success: true,
    data: { markedRead: result.modifiedCount, readAt }
  });
});
