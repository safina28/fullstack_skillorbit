import { ContactMessage } from '../models/ContactMessage.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const submitContactMessage = asyncHandler(async (req, res) => {
  const created = await ContactMessage.create(req.body);

  res.status(201).json({
    success: true,
    message: 'Thank you for reaching out. Your message has been recorded.',
    data: {
      ticketId: String(created._id),
      submittedAt: created.createdAt
    }
  });
});
