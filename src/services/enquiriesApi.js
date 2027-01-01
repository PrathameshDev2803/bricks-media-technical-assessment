/**
 * API client for Polka Collective general enquiries.
 *
 * Expects an Express + PostgreSQL endpoint at POST /api/enquiries following
 * BACKEND_API_SPEC.md conventions:
 *   Success: 201 JSON (e.g. { id, status: "New", createdAt })
 *   Error:   { error: { code, message, fields } }
 *
 * Configure VITE_API_BASE_URL (e.g. http://localhost:5000) when the backend
 * runs on a different origin during development or production.
 * No mock success fallback is used here so connectivity issues stay visible.
 */

const API_BASE_URL = (import.meta.env?.VITE_API_BASE_URL || '').replace(
  /\/+$/,
  '',
)

export const ENQUIRIES_ENDPOINT = `${API_BASE_URL}/api/enquiries`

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
    throw new EnquiryApiError(
      'We could not reach our enquiry service right now. Your details are still saved above — please try again shortly.',
      { status: 0, code: 'NETWORK_ERROR' },
    )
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

  if (!response.ok) {
    const serverError = data?.error || {}
    const fallbackMessage =
      response.status === 404
        ? 'The enquiry service is not connected yet (POST /api/enquiries returned 404). Your details have been kept so you can retry once the backend is running.'
        : response.status >= 500
          ? 'Something went wrong on our side while saving your enquiry. Please try again in a moment.'
          : 'Please check your enquiry details and try again.'

    throw new EnquiryApiError(serverError.message || fallbackMessage, {
      status: response.status,
      code: serverError.code || `HTTP_${response.status}`,
      fieldErrors:
        serverError.fields && typeof serverError.fields === 'object'
          ? serverError.fields
          : {},
    })
  }

  return (
    data || {
      status: 'New',
    }
  )
}
