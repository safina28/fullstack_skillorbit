import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import { ROLES } from '../constants/roles.js';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    password: { type: String, required: true, select: false },
    college: { type: String, required: true, trim: true, maxlength: 160 },
    course: { type: String, required: true, trim: true, maxlength: 100 },
    semester: { type: Number, required: true, min: 1, max: 12 },
    bio: { type: String, trim: true, maxlength: 500, default: '' },
    availability: { type: String, trim: true, maxlength: 100, default: '' },
    profileImageUrl: { type: String, trim: true, default: '' },
    avatarPreset: {
      type: String,
      enum: ['auto', 'aanya', 'rohan', 'priya', 'orbit-violet', 'orbit-cyan', 'orbit-peach'],
      default: 'auto'
    },
    role: { type: String, enum: Object.values(ROLES), default: ROLES.STUDENT },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true, toJSON: { transform: (_doc, ret) => { ret.id = String(ret._id); delete ret.password; delete ret.__v; return ret; } } }
);

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = function comparePassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

export const User = mongoose.model('User', userSchema);
