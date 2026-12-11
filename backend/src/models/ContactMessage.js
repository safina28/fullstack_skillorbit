import mongoose from 'mongoose';

const contactMessageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
    category: {
      type: String,
      enum: [
        'General Inquiry',
        'Academic & MCA Demo',
        'Feature Feedback',
        'Collaboration',
        'Support',
        'Skill Sharing',
        'Suggestions & Feedback',
        'General Queries',
        'Technical Issues'
      ],
      default: 'General Inquiry'
    },
    subject: { type: String, required: true, trim: true, minlength: 3, maxlength: 140 },
    message: { type: String, required: true, trim: true, minlength: 10, maxlength: 2000 },
    status: { type: String, enum: ['new', 'reviewed'], default: 'new' }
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

export const ContactMessage = mongoose.model('ContactMessage', contactMessageSchema);
