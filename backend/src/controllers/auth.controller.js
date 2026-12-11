import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { createToken } from '../utils/token.js';

const authPayload = (user) => ({ user, token: createToken(user.id) });

export const register = asyncHandler(async (req, res) => {
  const exists = await User.exists({ email: req.body.email });
  if (exists) throw new ApiError(409, 'An account with this email already exists');
  const user = await User.create(req.body);
  res.status(201).json({ success: true, message: 'Account created successfully', data: authPayload(user) });
});

export const login = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email }).select('+password');
  if (!user || !(await user.comparePassword(req.body.password))) throw new ApiError(401, 'Invalid email or password');
  if (!user.isActive) throw new ApiError(403, 'This account is unavailable');
  res.json({ success: true, message: 'Signed in successfully', data: authPayload(user) });
});

export const me = asyncHandler(async (req, res) => res.json({ success: true, data: { user: req.user } }));
