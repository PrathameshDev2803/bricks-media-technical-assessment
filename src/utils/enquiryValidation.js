/**
 * Client-side validation and normalisation helpers for the Enquire Now form.
 *
 * Rules mirror backend/src/validators/enquiryValidator.js strictly.
 * Only "How can we help?" (message) is optional; every other field including
 * Company name and Privacy Policy consent is required.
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

export const INITIAL_ENQUIRY_VALUES = {
  name: '',
  companyName: '',
  email: '',
  phone: '',
  occasion: '',
  quantityRequired: '',
  budgetPerHamper: '',
  message: '',
  privacyConsent: false,
  website: '', // hidden honeypot spam trap
}

export const FIELD_ORDER = [
  'name',
  'companyName',
  'email',
  'phone',
  'occasion',
  'quantityRequired',
  'budgetPerHamper',
  'message',
  'privacyConsent',
]

export const FIELD_ID_MAP = {
  name: 'enquiry-name',
  companyName: 'enquiry-company',
  email: 'enquiry-email',
  phone: 'enquiry-phone',
  occasion: 'enquiry-occasion',
  quantityRequired: 'enquiry-quantity',
  budgetPerHamper: 'enquiry-budget',
  message: 'enquiry-message',
  privacyConsent: 'enquiry-consent',
}

const NAME_ALLOWED = /^[\p{L}][\p{L}\s'.-]*$/u
const COMPANY_ALLOWED = /^[\p{L}\d][\p{L}\d\s&.,'()/-]*$/u
const PHONE_ALLOWED_CHARS = /^[+\d\s-]+$/
const MAX_EMAIL_LENGTH = 254
const MAX_NAME_LENGTH = 150
const MAX_COMPANY_LENGTH = 200
const MAX_MESSAGE_LENGTH = 2000
const MAX_BUDGET = 100000000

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
 * Validates and normalises a strict Indian mobile number to E.164
 * (+91XXXXXXXXXX). Returns null when invalid.
 */
export function normaliseIndianMobile(raw) {
  if (typeof raw !== 'string') return null
  const trimmed = raw.trim()
  if (!trimmed || !PHONE_ALLOWED_CHARS.test(trimmed)) return null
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

export function validateField(fieldName, values) {
  const rawValue = values[fieldName]

  switch (fieldName) {
    case 'name': {
      const trimmed = String(rawValue ?? '').trim()
      if (!trimmed) return 'Please enter your name.'
      if (
        trimmed.length < 2 ||
        trimmed.length > MAX_NAME_LENGTH ||
        !NAME_ALLOWED.test(trimmed)
      ) {
        return 'Please enter a valid name.'
      }
      return ''
    }

    case 'companyName': {
      const trimmed = String(rawValue ?? '').trim()
      if (!trimmed) return 'Please enter your company name.'
      if (
        trimmed.length < 2 ||
        trimmed.length > MAX_COMPANY_LENGTH ||
        !COMPANY_ALLOWED.test(trimmed)
      ) {
        return 'Please enter a valid company name.'
      }
      return ''
    }

    case 'email': {
      const trimmed = String(rawValue ?? '').trim()
      if (!trimmed) return 'Please enter your email address.'
      if (!isValidEmail(trimmed)) {
        return 'Please enter a valid email address.'
      }
      return ''
    }

    case 'phone': {
      const trimmed = String(rawValue ?? '').trim()
      if (!trimmed || !normaliseIndianMobile(trimmed)) {
        return 'Please enter a valid 10-digit Indian mobile number.'
      }
      return ''
    }

    case 'occasion': {
      if (!rawValue || !OCCASION_OPTIONS.includes(rawValue)) {
        return 'Please select an occasion.'
      }
      return ''
    }

    case 'quantityRequired': {
      if (!rawValue || !QUANTITY_OPTIONS.includes(rawValue)) {
        return 'Please select the required quantity.'
      }
      return ''
    }

    case 'budgetPerHamper': {
      const trimmed = String(rawValue ?? '').trim()
      if (!trimmed) return 'Please enter your budget per hamper.'
      if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) {
        return 'Please enter a valid budget greater than zero.'
      }
      const parsed = Number(trimmed)
      if (!Number.isFinite(parsed) || parsed <= 0 || parsed > MAX_BUDGET) {
        return 'Please enter a valid budget greater than zero.'
      }
      return ''
    }

    case 'message': {
      const trimmed = String(rawValue ?? '').trim()
      const hasInvalidUnicode =
        trimmed.includes('\u0000') ||
        (typeof trimmed.isWellFormed === 'function'
          ? !trimmed.isWellFormed()
          : /[\uD800-\uDFFF]/.test(trimmed))
      if (hasInvalidUnicode) {
        return 'Message contains unsupported control characters.'
      }
      if (trimmed.length > MAX_MESSAGE_LENGTH) {
        return 'Message must be 2000 characters or fewer.'
      }
      return ''
    }

    case 'privacyConsent': {
      if (rawValue !== true) {
        return 'Please agree to the Privacy Policy before submitting your enquiry.'
      }
      return ''
    }

    default:
      return ''
  }
}

export function validateEnquiryForm(values) {
  const errors = {}
  for (const fieldName of FIELD_ORDER) {
    const message = validateField(fieldName, values)
    if (message) {
      errors[fieldName] = message
    }
  }
  return errors
}

/**
 * Builds the normalised JSON payload sent to POST /api/enquiries.
 * Status ("New") and consent timestamp are always enforced server-side.
 */
export function buildEnquiryPayload(values) {
  const normalisedPhone = normaliseIndianMobile(values.phone)
  const trimmedMessage = String(values.message ?? '').trim()
  const numericBudget = Number(String(values.budgetPerHamper).trim())

  return {
    name: String(values.name).trim(),
    companyName: String(values.companyName).trim(),
    email: String(values.email).trim().toLowerCase(),
    phone: normalisedPhone || String(values.phone).trim(),
    occasion: values.occasion,
    quantityRequired: values.quantityRequired,
    budgetPerHamper: numericBudget,
    message: trimmedMessage || '',
    privacyConsent: values.privacyConsent === true,
    website: String(values.website ?? ''),
  }
}
