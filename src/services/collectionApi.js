const API_BASE_URL = (import.meta.env?.VITE_API_BASE_URL || '').replace(
  /\/+$/,
  '',
)

export const COLLECTION_REQUESTS_ENDPOINT = `${API_BASE_URL}/api/collection-requests`
export const COLLECTION_VERIFY_ENDPOINT = `${API_BASE_URL}/api/collection-requests/verify`

export const COLLECTION_GENERIC_ERROR =
  'Something went wrong while saving your details. Please try again.'

export class CollectionApiError extends Error {
  constructor(message, { status = 0, fieldErrors = {} } = {}) {
    super(message)
    this.name = 'CollectionApiError'
    this.status = status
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
 * Verifies a stored catalogue access token with the backend.
 * Returns:
 *   'granted'  — server explicitly verified the signed token (200)
 *   'denied'   — server rejected/expired/tampered token (401 / 403)
 *   'offline'  — transient network/server issue; caller avoids false lockouts
 */
export async function verifyCollectionAccess(token, { signal } = {}) {
  if (!token || typeof token !== 'string') return 'denied'

  try {
    const response = await fetch(COLLECTION_VERIFY_ENDPOINT, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
      signal,
    })

    if (response.status === 200) {
      const data = await response.json().catch(() => null)
      return data?.granted === true ? 'granted' : 'denied'
    }

    if (response.status === 401 || response.status === 403) {
      return 'denied'
    }

    return 'offline'
  } catch (error) {
    if (error?.name === 'AbortError') return 'offline'
    return 'offline'
  }
}
