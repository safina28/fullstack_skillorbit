import { ApiError } from '../utils/ApiError.js';

export const notFound = (req, _res, next) => next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));

export const errorHandler = (error, _req, res, _next) => {
  if (error?.code === 11000) {
    const fields = Object.keys(error.keyPattern ?? error.keyValue ?? {});
    const message = fields.includes('email')
      ? 'An account with this email already exists'
      : fields.includes('slug')
        ? 'A skill with this name already exists'
        : fields.includes('user') && fields.includes('skill') && fields.includes('type')
          ? 'This skill is already in your Skill DNA list'
          : 'A record with the same unique value already exists';
    return res.status(409).json({ success: false, message });
  }
  const statusCode = error instanceof ApiError ? error.statusCode : 500;
  if (statusCode >= 500) console.error(error);
  const message = statusCode >= 500 ? 'Unexpected server error' : error.message || 'Request failed';
  return res.status(statusCode).json({ success: false, message, ...(statusCode < 500 && error.details ? { errors: error.details } : {}) });
};
