/**
 * Form options and client-side validation helpers for the Enquire Now form.
 *
 * Dropdown labels match the observed options documented in SITE_STRUCTURE.md.
 * Note: ">100" and "100 - 250" are preserved verbatim from the reference site
 * rather than silently altered; update QUANTITY_OPTIONS once confirmed.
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
  company: '',
  email: '',
  phone: '',
  occasion: '',
  quantityRequired: '',
  budgetPerHamper: '',
  message: '',
  consent: false,
}

export const FIELD_ORDER = [
  'name',
  'company',
  'email',
  'phone',
  'occasion',
  'quantityRequired',
  'budgetPerHamper',
  'message',
  'consent',
]

export const FIELD_ID_MAP = {
  name: 'enquiry-name',
  company: 'enquiry-company',
  email: 'enquiry-email',
  phone: 'enquiry-phone',
  occasion: 'enquiry-occasion',
  quantityRequired: 'enquiry-quantity',
  budgetPerHamper: 'enquiry-budget',
  message: 'enquiry-message',
  consent: 'enquiry-consent',
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const PHONE_ALLOWED_CHARS = /^[+\d\s().-]+$/

export function validateField(fieldName, values) {
  const rawValue = values[fieldName]

  switch (fieldName) {
    case 'name': {
      const trimmed = String(rawValue ?? '').trim()
      if (!trimmed) return 'Please enter your name.'
      if (trimmed.length < 2) return 'Name must be at least 2 characters.'
      if (trimmed.length > 160) return 'Name must be 160 characters or fewer.'
      return ''
    }

    case 'company': {
      const trimmed = String(rawValue ?? '').trim()
      if (trimmed.length > 180) {
        return 'Company name must be 180 characters or fewer.'
      }
      return ''
    }

    case 'email': {
      const trimmed = String(rawValue ?? '').trim()
      if (!trimmed) return 'Please enter your email address.'
      if (trimmed.length > 255 || !EMAIL_PATTERN.test(trimmed)) {
        return 'Please enter a valid email address.'
      }
      return ''
    }

    case 'phone': {
      const trimmed = String(rawValue ?? '').trim()
      if (!trimmed) return 'Please enter your phone number.'
      if (!PHONE_ALLOWED_CHARS.test(trimmed)) {
        return 'Please enter a valid phone number using digits and + / - only.'
      }
      const digitsOnly = trimmed.replace(/\D/g, '')
      if (digitsOnly.length < 10 || digitsOnly.length > 15) {
        return 'Please enter a valid phone number (10 to 15 digits).'
      }
      return ''
    }

    case 'occasion': {
      if (!rawValue) return 'Please select an occasion.'
      if (!OCCASION_OPTIONS.includes(rawValue)) {
        return 'Please select a valid occasion from the list.'
      }
      return ''
    }

    case 'quantityRequired': {
      if (!rawValue) return 'Please select the quantity required.'
      if (!QUANTITY_OPTIONS.includes(rawValue)) {
        return 'Please select a valid quantity range from the list.'
      }
      return ''
    }

    case 'budgetPerHamper': {
      const trimmed = String(rawValue ?? '').trim()
      if (!trimmed) return 'Please enter your budget per hamper.'
      if (!/^\d+$/.test(trimmed)) {
        return 'Please enter a positive whole number in INR (for example, 1500).'
      }
      const parsed = Number.parseInt(trimmed, 10)
      if (!Number.isSafeInteger(parsed) || parsed < 1) {
        return 'Budget per hamper must be at least ₹1.'
      }
      if (parsed > 10000000) {
        return 'Please enter a realistic budget per hamper.'
      }
      return ''
    }

    case 'message': {
      const trimmed = String(rawValue ?? '').trim()
      if (trimmed.length > 2000) {
        return 'Message must be 2000 characters or fewer.'
      }
      return ''
    }

    case 'consent': {
      if (!rawValue) {
        return 'Please accept the Privacy Policy consent before submitting.'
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
 * Note: The Express backend should always validate input again and enforce
 * initial status "New" (or "new") and consent timestamp server-side.
 */
export function buildEnquiryPayload(values) {
  return {
    name: values.name.trim(),
    company: values.company.trim() || null,
    email: values.email.trim().toLowerCase(),
    phone: values.phone.trim(),
    occasion: values.occasion,
    quantityRequired: values.quantityRequired,
    budgetPerHamper: Number.parseInt(String(values.budgetPerHamper).trim(), 10),
    message: values.message.trim() || null,
    consent: Boolean(values.consent),
    status: 'New',
  }
}
