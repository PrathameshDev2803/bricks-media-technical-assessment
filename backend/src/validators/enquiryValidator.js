/**
 * Independent server-side validation and normalisation for POST /api/enquiries.
 *
 * Mirrors the frontend rules strictly — frontend validation is never treated
 * as a security boundary.
 */

export const OCCASION_OPTIONS = [
  'Festive Gifting',
  'New Year Gifting',
  'Event / Conference',
  'Employee Gifting',
  'Wedding',
  'Other',
]

export const QUANTITY_OPTIONS = [
  '>100',
  '100 - 250',
  '250 - 500',
  '500 - 1000',
  '1000+',
]

const NAME_ALLOWED = /^[\p{L}][\p{L}\s'.-]*$/u
const COMPANY_ALLOWED = /^[\p{L}\d][\p{L}\d\s&.,'()/-]*$/u
const PHONE_ALLOWED_CHARS = /^[+\d\s-]+$/
const MAX_EMAIL_LENGTH = 254
const MAX_NAME_LENGTH = 150
const MAX_COMPANY_LENGTH = 200
const MAX_MESSAGE_LENGTH = 2000
const MAX_BUDGET = 100000000

/**
 * Practical RFC-aligned email validator that rejects whitespace, multiple "@",
 * consecutive dots, leading/trailing dots, and missing domain TLD without
 * rejecting legitimate addresses.
 */
export function isValidEmail(raw) {
  if (typeof raw !== 'string') return false
  const email = raw.trim()
  if (!email || email.length > MAX_EMAIL_LENGTH) return false
  if (/\s/.test(email)) return false
  if (email.includes('..')) return false

  const parts = email.split('@')
  if (parts.length !== 2) return false

  const [local, domain] = parts
  if (!local || !domain) return false
  if (local.length > 64 || domain.length > 253) return false
  if (local.startsWith('.') || local.endsWith('.')) return false
  if (domain.startsWith('.') || domain.endsWith('.')) return false
  if (!/^[A-Za-z0-9.!$'*+^_`{|}~-]+$/.test(local)) return false

  const labels = domain.split('.')
  if (labels.length < 2) return false

  const tld = labels[labels.length - 1]
  if (!/^[A-Za-z]{2,63}$/.test(tld)) return false

  for (const label of labels) {
    if (!label || label.length > 63) return false
    if (label.startsWith('-') || label.endsWith('-')) return false
    if (!/^[A-Za-z0-9-]+$/.test(label)) return false
  }

  return true
}

/**
 * Strictly validates an Indian mobile number and normalises it to E.164
 * (+91XXXXXXXXXX). Accepts 10 digits starting with 6–9, optionally prefixed
 * with "+91" or "91" (with optional spaces or hyphens).
 *
 * Returns the normalised string on success, or null if invalid.
 */
export function normaliseIndianMobile(raw) {
  if (typeof raw !== 'string') return null
  const trimmed = raw.trim()
  if (!trimmed || !PHONE_ALLOWED_CHARS.test(trimmed)) return null

  // Reject misplaced "+" (only allowed as the very first character)
  if (trimmed.indexOf('+') > 0) return null

  const compact = trimmed.replace(/[\s-]/g, '')

  let national
  if (/^\+91[6-9]\d{9}$/.test(compact)) {
    national = compact.slice(3)
  } else if (/^91[6-9]\d{9}$/.test(compact)) {
    national = compact.slice(2)
  } else if (/^[6-9]\d{9}$/.test(compact)) {
    national = compact
  } else {
    return null
  }

  return `+91${national}`
}

/**
 * Validates and normalises a raw enquiry request body.
 * Returns `{ valid: boolean, errors: Record<string,string>, data?: object, spam?: boolean }`.
 */
export function validateEnquiryBody(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return {
      valid: false,
      errors: { _form: 'Invalid request body.' },
    }
  }

  // Honeypot field: bots often fill hidden "website" fields
  if (typeof body.website === 'string' && body.website.trim().length > 0) {
    return {
      valid: false,
      spam: true,
      errors: { _form: 'Unable to process your enquiry at this time.' },
    }
  }

  const errors = {}

  // 1. Name (required)
  const rawName = body.name
  const name = typeof rawName === 'string' ? rawName.trim() : ''
  if (!name) {
    errors.name = 'Please enter your name.'
  } else if (name.length > MAX_NAME_LENGTH || name.length < 2 || !NAME_ALLOWED.test(name)) {
    errors.name = 'Please enter a valid name.'
  }

  // 2. Company name (required)
  const rawCompany = body.companyName ?? body.company
  const companyName = typeof rawCompany === 'string' ? rawCompany.trim() : ''
  if (!companyName) {
    errors.companyName = 'Please enter your company name.'
  } else if (
    companyName.length > MAX_COMPANY_LENGTH ||
    companyName.length < 2 ||
    !COMPANY_ALLOWED.test(companyName)
  ) {
    errors.companyName = 'Please enter a valid company name.'
  }

  // 3. Email (required)
  const rawEmail = body.email
  const email = typeof rawEmail === 'string' ? rawEmail.trim().toLowerCase() : ''
  if (!email) {
    errors.email = 'Please enter your email address.'
  } else if (!isValidEmail(email)) {
    errors.email = 'Please enter a valid email address.'
  }

  // 4. Phone (required, strict Indian mobile)
  const rawPhone = body.phone
  const trimmedPhone = typeof rawPhone === 'string' ? rawPhone.trim() : ''
  const phone = normaliseIndianMobile(trimmedPhone)
  if (!trimmedPhone) {
    errors.phone = 'Please enter a valid 10-digit Indian mobile number.'
  } else if (!phone) {
    errors.phone = 'Please enter a valid 10-digit Indian mobile number.'
  }

  // 5. Occasion (required, strict allow-list)
  const occasion = typeof body.occasion === 'string' ? body.occasion.trim() : ''
  if (!occasion || !OCCASION_OPTIONS.includes(occasion)) {
    errors.occasion = 'Please select an occasion.'
  }

  // 6. Quantity required (required, strict allow-list)
  const quantityRequired =
    typeof body.quantityRequired === 'string' ? body.quantityRequired.trim() : ''
  if (!quantityRequired || !QUANTITY_OPTIONS.includes(quantityRequired)) {
    errors.quantityRequired = 'Please select the required quantity.'
  }

  // 7. Budget per hamper (required, positive finite number)
  const rawBudget = body.budgetPerHamper
  let budgetPerHamper = null
  if (
    rawBudget === undefined ||
    rawBudget === null ||
    (typeof rawBudget === 'string' && rawBudget.trim() === '')
  ) {
    errors.budgetPerHamper = 'Please enter your budget per hamper.'
  } else if (typeof rawBudget === 'number') {
    const rounded = Math.round(rawBudget * 100) / 100
    const hasExcessPrecision =
      Math.abs(rawBudget * 100 - Math.round(rawBudget * 100)) > 1e-8
    if (
      !Number.isFinite(rawBudget) ||
      hasExcessPrecision ||
      rounded <= 0 ||
      rounded > MAX_BUDGET
    ) {
      errors.budgetPerHamper = 'Please enter a valid budget greater than zero.'
    } else {
      budgetPerHamper = rounded
    }
  } else if (typeof rawBudget === 'string') {
    const trimmedBudget = rawBudget.trim()
    if (!/^\d+(\.\d{1,2})?$/.test(trimmedBudget)) {
      errors.budgetPerHamper = 'Please enter a valid budget greater than zero.'
    } else {
      const parsed = Number(trimmedBudget)
      if (!Number.isFinite(parsed) || parsed <= 0 || parsed > MAX_BUDGET) {
        errors.budgetPerHamper = 'Please enter a valid budget greater than zero.'
      } else {
        budgetPerHamper = parsed
      }
    }
  } else {
    errors.budgetPerHamper = 'Please enter a valid budget greater than zero.'
  }

  // 8. How can we help? (ONLY optional field)
  let message = null
  if (body.message !== undefined && body.message !== null) {
    if (typeof body.message !== 'string') {
      errors.message = 'Please enter a valid message.'
    } else {
      const trimmedMessage = body.message.trim()
      const hasInvalidUnicode =
        trimmedMessage.includes('\u0000') ||
        (typeof trimmedMessage.isWellFormed === 'function'
          ? !trimmedMessage.isWellFormed()
          : /[\uD800-\uDFFF]/.test(trimmedMessage))
      if (hasInvalidUnicode) {
        errors.message = 'Message contains unsupported control characters.'
      } else if (trimmedMessage.length > MAX_MESSAGE_LENGTH) {
        errors.message = 'Message must be 2000 characters or fewer.'
      } else if (trimmedMessage.length > 0) {
        message = trimmedMessage
      }
    }
  }

  // 9. Privacy Policy consent (required boolean true)
  const privacyConsent = body.privacyConsent ?? body.consent
  if (privacyConsent !== true) {
    errors.privacyConsent =
      'Please agree to the Privacy Policy before submitting your enquiry.'
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors }
  }

  return {
    valid: true,
    errors: {},
    data: {
      name,
      companyName,
      email,
      phone,
      occasion,
      quantityRequired,
      budgetPerHamper,
      message,
      privacyConsent: true,
      consentedAt: new Date().toISOString(),
    },
  }
}
