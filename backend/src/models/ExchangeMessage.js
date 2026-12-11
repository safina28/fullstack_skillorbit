import mongoose from 'mongoose';

const sharedLinkSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true, maxlength: 100 },
    url: { type: String, required: true, trim: true, maxlength: 2048 },
    type: { type: String, enum: ['resource', 'meeting'], required: true }
  },
  { _id: false }
);

const exchangeMessageSchema = new mongoose.Schema(
  {
    exchange: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Exchange',
      required: true,
      immutable: true
    },
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      immutable: true
    },
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      immutable: true
    },
    content: { type: String, trim: true, maxlength: 4000, default: '' },
    links: { type: [sharedLinkSchema], default: [] },
    readAt: { type: Date, default: null }
  },
  { timestamps: true }
);

exchangeMessageSchema.pre('validate', function validateParticipants() {
  if (this.sender && this.recipient && String(this.sender) === String(this.recipient)) {
    this.invalidate('recipient', 'A message must have two different participants');
  }
  if (!this.content?.trim() && !this.links?.length) {
    this.invalidate('content', 'A message must include text or a shared link');
  }
});

exchangeMessageSchema.index({ exchange: 1, createdAt: -1, _id: -1 });
exchangeMessageSchema.index({ exchange: 1, recipient: 1, readAt: 1 });

export const ExchangeMessage = mongoose.model('ExchangeMessage', exchangeMessageSchema);
