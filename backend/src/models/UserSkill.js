import mongoose from 'mongoose';
import { PROFICIENCY_LEVELS } from '../constants/skillCatalog.js';

const userSkillSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    skill: { type: mongoose.Schema.Types.ObjectId, ref: 'Skill', required: true, index: true },
    type: { type: String, required: true, enum: ['teach', 'learn'], index: true },
    proficiency: { type: String, required: true, enum: PROFICIENCY_LEVELS, default: 'intermediate' },
    notes: { type: String, trim: true, maxlength: 240, default: '' }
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

userSkillSchema.index({ user: 1, skill: 1, type: 1 }, { unique: true });

export const UserSkill = mongoose.model('UserSkill', userSkillSchema);
