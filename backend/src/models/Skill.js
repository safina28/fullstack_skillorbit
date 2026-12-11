import mongoose from 'mongoose';
import { SKILL_CATEGORIES } from '../constants/skillCatalog.js';

const skillSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    category: { type: String, required: true, enum: SKILL_CATEGORIES, index: true },
    description: { type: String, trim: true, maxlength: 300, default: '' },
    topics: { type: [String], default: [] },
    isFeatured: { type: Boolean, default: false },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }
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

skillSchema.index({ name: 'text', description: 'text', category: 'text' });

export const Skill = mongoose.model('Skill', skillSchema);
