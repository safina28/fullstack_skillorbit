import mongoose from 'mongoose';

const exchangeSessionSchema = new mongoose.Schema(
  {
    exchange: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Exchange',
      required: true,
      immutable: true
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      immutable: true
    },
    teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    learner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true, minlength: 3, maxlength: 120 },
    skill: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    description: { type: String, trim: true, maxlength: 1000, default: '' },
    startsAt: { type: Date, required: true },
    durationMinutes: { type: Number, required: true, min: 15, max: 240 },
    meetingPlatform: {
      type: String,
      enum: ['google_meet', 'zoom', 'microsoft_teams', 'other'],
      required: true
    },
    meetingUrl: { type: String, required: true, trim: true, maxlength: 2048 },
    status: {
      type: String,
      enum: ['scheduled', 'completed', 'cancelled', 'rescheduled'],
      default: 'scheduled',
      index: true
    },
    rescheduledAt: { type: Date, default: null },
    completedAt: { type: Date, default: null },
    cancelledAt: { type: Date, default: null },
    cancelledBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    cancelReason: {
      type: String,
      enum: ['participant', 'exchange_archived'],
      default: null
    }
  },
  { timestamps: true }
);

exchangeSessionSchema.pre('validate', function validateParticipants() {
  if (this.teacher && this.learner && String(this.teacher) === String(this.learner)) {
    this.invalidate('learner', 'A session must have two different participants');
  }
});

exchangeSessionSchema.index({ exchange: 1, startsAt: 1, status: 1 });
exchangeSessionSchema.index({ teacher: 1, startsAt: 1 });
exchangeSessionSchema.index({ learner: 1, startsAt: 1 });

export const ExchangeSession = mongoose.model('ExchangeSession', exchangeSessionSchema);
