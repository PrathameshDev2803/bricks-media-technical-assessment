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

export const collectionRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 20, // max 20 catalogue access requests per IP per window
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    success: false,
    message:
      'Too many registration attempts from this device. Please wait a few minutes and try again.',
  },
})

export const collectionVerifyRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 60, // generous for legitimate browser reloads, blocks verify flooding
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    success: false,
    granted: false,
    message:
      'Too many verification attempts. Please wait a few minutes and try again.',
  },
})

export const collectionPdfRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 60, // supports range requests / viewer retries while blocking abuse
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    success: false,
    message:
      'Too many catalogue requests. Please wait a few minutes and try again.',
  },
})

export const adminLoginRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 10, // stricter limit for failed admin login attempts
  skipSuccessfulRequests: true,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    success: false,
    message:
      'Too many sign-in attempts. Please wait a few minutes and try again.',
  },
})

export const adminChangePasswordRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 10, // prevents current-password brute-force with active session
  skipSuccessfulRequests: true,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    success: false,
    message:
      'Too many password change attempts. Please wait a few minutes and try again.',
  },
})
