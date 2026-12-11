import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, immutable: true },
    exchange: { type: mongoose.Schema.Types.ObjectId, ref: 'Exchange', required: true, immutable: true },
    session: { type: mongoose.Schema.Types.ObjectId, ref: 'ExchangeSession', default: null, immutable: true },
    relatedMessage: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ExchangeMessage',
      default: null,
      immutable: true
    },
    type: {
      type: String,
      enum: [
        'exchange_accepted',
        'new_message',
        'session_scheduled',
        'session_rescheduled',
        'session_cancelled',
        'session_approaching'
      ],
      required: true,
      immutable: true
    },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    body: { type: String, required: true, trim: true, maxlength: 500 },
    dedupeKey: { type: String, required: true, unique: true, immutable: true },
    scheduledFor: { type: Date, required: true, index: true },
    status: {
      type: String,
      enum: ['pending', 'unread', 'read', 'cancelled'],
      default: 'unread',
      index: true
    },
    readAt: { type: Date, default: null }
  },
  { timestamps: true }
);

notificationSchema.index({ recipient: 1, status: 1, scheduledFor: 1, createdAt: -1 });

export const Notification = mongoose.model('Notification', notificationSchema);
