import {
  isValidEmail,
  normaliseIndianMobile,
} from './enquiryValidation.js'

export const INITIAL_COLLECTION_VALUES = {
  fullName: '',
  phone: '',
  email: '',
  website: '', // hidden honeypot trap
}

export const COLLECTION_FIELD_ORDER = ['fullName', 'phone', 'email']

export const COLLECTION_FIELD_IDS = {
  fullName: 'collection-full-name',
  phone: 'collection-phone',
  email: 'collection-email',
}

const NAME_ALLOWED = /^[\p{L}][\p{L}\s'.-]*$/u
const MAX_NAME_LENGTH = 150

export function validateCollectionField(fieldName, values) {
  const raw = values[fieldName]

  switch (fieldName) {
    case 'fullName': {
      const trimmed = String(raw ?? '').trim()
      if (!trimmed) return 'Please enter your full name.'
      if (
        trimmed.length < 2 ||
        trimmed.length > MAX_NAME_LENGTH ||
        !NAME_ALLOWED.test(trimmed)
      ) {
        return 'Please enter a valid full name.'
      }
      return ''
    }

    case 'phone': {
      const trimmed = String(raw ?? '').trim()
      if (!trimmed || !normaliseIndianMobile(trimmed)) {
        return 'Please enter a valid 10-digit Indian mobile number.'
      }
      return ''
    }

    case 'email': {
      const trimmed = String(raw ?? '').trim()
      if (!trimmed) return 'Please enter your email address.'
      if (!isValidEmail(trimmed)) {
        return 'Please enter a valid email address.'
      }
      return ''
    }

    default:
      return ''
  }
}

export function validateCollectionForm(values) {
  const errors = {}
  for (const field of COLLECTION_FIELD_ORDER) {
    const message = validateCollectionField(field, values)
    if (message) errors[field] = message
  }
  return errors
}

export function buildCollectionPayload(values) {
  const normalisedPhone = normaliseIndianMobile(values.phone)
  return {
    fullName: String(values.fullName).trim(),
    phone: normalisedPhone || String(values.phone).trim(),
    email: String(values.email).trim().toLowerCase(),
    website: String(values.website ?? ''),
  }
}
