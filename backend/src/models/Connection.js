import mongoose from 'mongoose';

const connectionSchema = new mongoose.Schema(
  {
    requester: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    offeredSkill: { type: String, trim: true, maxlength: 80, default: '' },
    requestedSkill: { type: String, trim: true, maxlength: 80, default: '' },
    message: { type: String, required: true, trim: true, minlength: 5, maxlength: 500 },
    status: { type: String, enum: ['pending', 'accepted', 'declined'], default: 'pending', index: true }
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        delete ret.__v;
        return ret;
      }
    }
  }
);

connectionSchema.index({ requester: 1, recipient: 1, status: 1 });

export const Connection = mongoose.model('Connection', connectionSchema);
