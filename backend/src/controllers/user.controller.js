import { asyncHandler } from '../utils/asyncHandler.js';

export const getMe = asyncHandler(async (req, res) => res.json({ success: true, data: { user: req.user } }));

export const updateMe = asyncHandler(async (req, res) => {
  Object.assign(req.user, req.body);
  await req.user.save();
  res.json({ success: true, message: 'Profile updated successfully', data: { user: req.user } });
});
