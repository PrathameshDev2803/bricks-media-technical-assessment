const API_BASE_URL = (import.meta.env?.VITE_API_BASE_URL || '').replace(
  /\/+$/,
  '',
)

export const COLLECTION_REQUESTS_ENDPOINT = `${API_BASE_URL}/api/collection-requests`
export const COLLECTION_VERIFY_ENDPOINT = `${API_BASE_URL}/api/collection-requests/verify`
export const CATALOGUE_PDF_ENDPOINT = `${API_BASE_URL}/api/collection-requests/catalogue.pdf`

export const COLLECTION_GENERIC_ERROR =
  'Something went wrong while saving your details. Please try again.'

export class CollectionApiError extends Error {
  constructor(
    message,
    { status = 0, code = '', expired = false, fieldErrors = {} } = {},
  ) {
    super(message)
    this.name = 'CollectionApiError'
    this.status = status
    this.code = code
    this.expired = expired
    this.fieldErrors = fieldErrors
  }
}

export async function submitCollectionRequest(payload, { signal } = {}) {
  let response

  try {
    response = await fetch(COLLECTION_REQUESTS_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      // Allows backend to store the signed access token inside an HttpOnly cookie
      credentials: 'include',
      body: JSON.stringify(payload),
      signal,
    })
  } catch (error) {
    if (error?.name === 'AbortError') throw error
    throw new CollectionApiError(COLLECTION_GENERIC_ERROR, { status: 0 })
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

  if (!response.ok || data?.success === false || !data?.data?.accessToken) {
    const fieldErrors =
      data?.errors && typeof data.errors === 'object' ? data.errors : {}
    const message =
      (response.status === 400 || response.status === 429) && data?.message
        ? data.message
        : COLLECTION_GENERIC_ERROR
    throw new CollectionApiError(message, {
      status: response.status,
      fieldErrors,
    })
  }

  return data
}

/**
 * Verifies catalogue access with the backend using the HttpOnly cookie
 * (plus an optional in-memory Bearer token for immediate post-submit requests).
 * Returns { status: 'granted' | 'expired' | 'denied' | 'offline' }.
 */
export async function verifyCollectionAccess(
  inMemoryToken = '',
  { signal } = {},
) {
  const headers = { Accept: 'application/json' }
  if (inMemoryToken && typeof inMemoryToken === 'string') {
    headers.Authorization = `Bearer ${inMemoryToken}`
  }

  try {
    const response = await fetch(COLLECTION_VERIFY_ENDPOINT, {
      method: 'GET',
      headers,
      credentials: 'include',
      signal,
    })

    if (response.status === 200) {
      const data = await response.json().catch(() => null)
      return { status: data?.granted === true ? 'granted' : 'denied' }
    }

    if (response.status === 401 || response.status === 403) {
      const data = await response.json().catch(() => null)
      if (data?.expired === true || data?.code === 'TOKEN_EXPIRED') {
        return { status: 'expired' }
      }
      return { status: 'denied' }
    }

    return { status: 'offline' }
  } catch (error) {
    if (error?.name === 'AbortError') return { status: 'offline' }
    return { status: 'offline' }
  }
}

/**
 * Fetches the protected catalogue PDF as raw bytes (never exposed via public URL or blob link).
 */
export async function fetchCataloguePdfBytes(
  inMemoryToken = '',
  { signal } = {},
) {
  const headers = { Accept: 'application/pdf' }
  if (inMemoryToken && typeof inMemoryToken === 'string') {
    headers.Authorization = `Bearer ${inMemoryToken}`
  }

  let response
  try {
    response = await fetch(CATALOGUE_PDF_ENDPOINT, {
      method: 'GET',
      headers,
      credentials: 'include',
      signal,
    })
  } catch (error) {
    if (error?.name === 'AbortError') throw error
    throw new CollectionApiError(
      'We could not load the catalogue right now. Please check your connection and try again.',
      { status: 0, code: 'NETWORK_ERROR' },
    )
  }

  if (!response.ok) {
    let data = null
    const contentType = response.headers.get('content-type') || ''
    if (contentType.includes('application/json')) {
      data = await response.json().catch(() => null)
    }

    if (response.status === 401 || response.status === 403) {
      const expired = data?.expired === true || data?.code === 'TOKEN_EXPIRED'
      throw new CollectionApiError(
        data?.message ||
          (expired
            ? 'Your catalogue access has expired.'
            : 'Catalogue access is unavailable.'),
        {
          status: response.status,
          code: data?.code || (expired ? 'TOKEN_EXPIRED' : 'ACCESS_DENIED'),
          expired,
        },
      )
    }

    throw new CollectionApiError(
      data?.message ||
        'We could not load the catalogue right now. Please try again.',
      { status: response.status, code: 'LOAD_FAILED' },
    )
  }

  const buffer = await response.arrayBuffer()
  return new Uint8Array(buffer)
}
