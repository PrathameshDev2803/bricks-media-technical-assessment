import rateLimit from 'express-rate-limit'

export const enquiryRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 20, // max 20 enquiry submissions per IP per window
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    success: false,
    message:
      'Too many enquiry attempts from this device. Please wait a few minutes and try again.',
  },
})
