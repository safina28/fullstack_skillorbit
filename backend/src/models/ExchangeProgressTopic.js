import mongoose from 'mongoose';

const exchangeProgressTopicSchema = new mongoose.Schema(
  {
    exchange: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Exchange',
      required: true,
      immutable: true
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      immutable: true
    },
    track: { type: String, enum: ['teaching', 'learning'], required: true, immutable: true },
    skill: { type: String, required: true, trim: true, minlength: 2, maxlength: 80, immutable: true },
    title: { type: String, required: true, trim: true, minlength: 3, maxlength: 120 },
    notes: { type: String, trim: true, maxlength: 1000, default: '' },
    status: { type: String, enum: ['planned', 'completed'], default: 'planned', index: true },
    completedAt: { type: Date, default: null }
  },
  { timestamps: true }
);

exchangeProgressTopicSchema.index({ exchange: 1, student: 1, track: 1, status: 1, createdAt: 1 });

export const ExchangeProgressTopic = mongoose.model(
  'ExchangeProgressTopic',
  exchangeProgressTopicSchema
);
