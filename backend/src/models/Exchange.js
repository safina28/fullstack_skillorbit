import mongoose from 'mongoose';

const exchangeSchema = new mongoose.Schema(
  {
    connection: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Connection',
      required: true,
      immutable: true,
      unique: true
    },
    requester: {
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
    offeredSkill: { type: String, trim: true, maxlength: 80, default: '' },
    requestedSkill: { type: String, trim: true, maxlength: 80, default: '' },
    status: { type: String, enum: ['active', 'archived'], default: 'active', index: true },
    archivedAt: { type: Date, default: null }
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        ret.id = String(ret._id);
        delete ret.__v;
        return ret;
      }
    }
  }
);

exchangeSchema.pre('validate', function validateParticipants() {
  if (this.requester && this.recipient && String(this.requester) === String(this.recipient)) {
    this.invalidate('recipient', 'An exchange must have two different participants');
  }
});

exchangeSchema.index({ requester: 1, status: 1, updatedAt: -1 });
exchangeSchema.index({ recipient: 1, status: 1, updatedAt: -1 });

export const Exchange = mongoose.model('Exchange', exchangeSchema);
