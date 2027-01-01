import {
  isValidEmail,
  normaliseIndianMobile,
} from './enquiryValidator.js'

const NAME_ALLOWED = /^[\p{L}][\p{L}\s'.-]*$/u
const MAX_NAME_LENGTH = 150

/**
 * Independent server-side validation for POST /api/collection-requests.
 * Reuses the strict email and Indian mobile helpers from enquiryValidator.js.
 */
export function validateCollectionRequestBody(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return {
      valid: false,
      errors: { _form: 'Invalid request body.' },
    }
  }

  // Hidden honeypot spam trap
  if (typeof body.website === 'string' && body.website.trim().length > 0) {
    return {
      valid: false,
      spam: true,
      errors: { _form: 'Unable to process your request at this time.' },
    }
  }

  const errors = {}

  const rawName = body.fullName ?? body.name
  const fullName = typeof rawName === 'string' ? rawName.trim() : ''
  if (!fullName) {
    errors.fullName = 'Please enter your full name.'
  } else if (
    fullName.length < 2 ||
    fullName.length > MAX_NAME_LENGTH ||
    !NAME_ALLOWED.test(fullName)
  ) {
    errors.fullName = 'Please enter a valid full name.'
  }

  const rawPhone = body.phone ?? body.contactNumber
  const trimmedPhone = typeof rawPhone === 'string' ? rawPhone.trim() : ''
  const phone = normaliseIndianMobile(trimmedPhone)
  if (!trimmedPhone || !phone) {
    errors.phone = 'Please enter a valid 10-digit Indian mobile number.'
  }

  const rawEmail = body.email
  const email =
    typeof rawEmail === 'string' ? rawEmail.trim().toLowerCase() : ''
  if (!email) {
    errors.email = 'Please enter your email address.'
  } else if (!isValidEmail(email)) {
    errors.email = 'Please enter a valid email address.'
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors }
  }

  return {
    valid: true,
    errors: {},
    data: {
      fullName,
      phone,
      email,
    },
  }
}
