/**
 * API client for Polka Collective general enquiries.
 *
 * Expects POST /api/enquiries returning:
 *   201 Created: { success: true, message, data: { id, status: "New" } }
 *   400 Bad Req: { success: false, message, errors: { field: message } }
 *   500 Error:   { success: false, message }
 *
 * In development, Vite proxies /api to http://localhost:5000 (see vite.config.js).
 * Set VITE_API_BASE_URL when the backend is hosted on a separate origin.
 */

const API_BASE_URL = (import.meta.env?.VITE_API_BASE_URL || '').replace(
  /\/+$/,
  '',
)

export const ENQUIRIES_ENDPOINT = `${API_BASE_URL}/api/enquiries`

export const GENERIC_SUBMIT_ERROR =
  'Something went wrong while submitting your enquiry. Please try again.'

export class EnquiryApiError extends Error {
  constructor(
    message,
    { status = 0, code = 'REQUEST_FAILED', fieldErrors = {} } = {},
  ) {
    super(message)
    this.name = 'EnquiryApiError'
    this.status = status
    this.code = code
    this.fieldErrors = fieldErrors
  }
}

export async function submitEnquiry(payload, { signal } = {}) {
  let response

  try {
    response = await fetch(ENQUIRIES_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
      signal,
    })
  } catch (error) {
    if (error?.name === 'AbortError') {
      throw error
    }
    throw new EnquiryApiError(GENERIC_SUBMIT_ERROR, {
      status: 0,
      code: 'NETWORK_ERROR',
    })
  }

  let data = null
  const contentType = response.headers.get('content-type') || ''
  if (contentType.includes('application/json')) {
    try {
      data = await response.json()
    } catch {
      data = null
    }
  }

  if (!response.ok || data?.success === false) {
    const fieldErrors =
      data?.errors && typeof data.errors === 'object' ? data.errors : {}
    const serverMessage =
      response.status === 400 && data?.message
        ? data.message
        : response.status === 429 && data?.message
          ? data.message
          : GENERIC_SUBMIT_ERROR

    throw new EnquiryApiError(serverMessage, {
      status: response.status,
      code: response.status === 400 ? 'VALIDATION_ERROR' : `HTTP_${response.status}`,
      fieldErrors,
    })
  }

  return data
}
