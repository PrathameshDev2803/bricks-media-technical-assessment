const API_BASE_URL = (import.meta.env?.VITE_API_BASE_URL || '').replace(
  /\/+$/,
  '',
)

const STATE_CHANGING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE'])

export class AdminApiError extends Error {
  constructor(message, { status = 0, fieldErrors = {} } = {}) {
    super(message)
    this.name = 'AdminApiError'
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

async function adminFetch(path, { method = 'GET', body, signal } = {}) {
  const headers = { Accept: 'application/json' }
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
  }
  if (STATE_CHANGING_METHODS.has(method.toUpperCase())) {
    headers['X-Polka-Admin-CSRF'] = '1'
  }

  let response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      // Admin authentication uses HttpOnly cookies — never localStorage.
      credentials: 'include',
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    })
  } catch (error) {
    if (error?.name === 'AbortError') throw error
    throw new AdminApiError(
      'Unable to reach the server. Please check your connection and try again.',
      { status: 0 },
    )
  }

  let data = null
  const contentType = response.headers.get('content-type') || ''
  if (contentType.includes('application/json')) {
    data = await response.json().catch(() => null)
  }

  if (!response.ok || data?.success === false) {
    throw new AdminApiError(
      data?.message || 'Something went wrong. Please try again.',
      {
        status: response.status,
        fieldErrors:
          data?.errors && typeof data.errors === 'object' ? data.errors : {},
      },
    )
  }

  return data
}

export function adminLogin({ email, password }) {
  return adminFetch('/api/admin/login', {
    method: 'POST',
    body: { email, password },
  })
}

export function adminLogout() {
  return adminFetch('/api/admin/logout', { method: 'POST' })
}

export function adminMe(signal) {
  return adminFetch('/api/admin/me', { signal })
}

export function adminChangePassword(payload) {
  return adminFetch('/api/admin/change-password', {
    method: 'PUT',
    body: payload,
  })
}

export function fetchDashboardStats(range = '30d', signal) {
  return adminFetch(
    `/api/admin/dashboard/stats?range=${encodeURIComponent(range)}`,
    { signal },
  )
}

export function fetchSubmissionsOverTime(range = '30d', signal) {
  return adminFetch(
    `/api/admin/dashboard/submissions-over-time?range=${encodeURIComponent(range)}`,
    { signal },
  )
}

export function fetchRecentSubmissions({ type = 'all', limit = 8 } = {}, signal) {
  return adminFetch(
    `/api/admin/dashboard/recent-submissions?type=${encodeURIComponent(type)}&limit=${encodeURIComponent(limit)}`,
    { signal },
  )
}

export function fetchRecentActivity(limit = 8, signal) {
  return adminFetch(
    `/api/admin/dashboard/recent-activity?limit=${encodeURIComponent(limit)}`,
    { signal },
  )
}

export function fetchEnquiries(params = {}, signal) {
  const qs = new URLSearchParams()
  if (params.q) qs.set('q', params.q)
  if (params.status && params.status !== 'all') qs.set('status', params.status)
  if (params.from) qs.set('from', params.from)
  if (params.to) qs.set('to', params.to)
  qs.set('page', String(params.page || 1))
  qs.set('limit', String(params.limit || 10))
  return adminFetch(`/api/admin/enquiries?${qs.toString()}`, { signal })
}

export function fetchEnquiryById(id, signal) {
  return adminFetch(`/api/admin/enquiries/${encodeURIComponent(id)}`, { signal })
}

export function patchEnquiryStatus(id, status) {
  return adminFetch(`/api/admin/enquiries/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    body: { status },
  })
}

export function fetchCatalogueAccess(params = {}, signal) {
  const qs = new URLSearchParams()
  if (params.q) qs.set('q', params.q)
  if (params.from) qs.set('from', params.from)
  if (params.to) qs.set('to', params.to)
  qs.set('page', String(params.page || 1))
  qs.set('limit', String(params.limit || 10))
  return adminFetch(`/api/admin/catalogue-access?${qs.toString()}`, { signal })
}

export function fetchCatalogueAccessById(id, signal) {
  return adminFetch(`/api/admin/catalogue-access/${encodeURIComponent(id)}`, {
    signal,
  })
}
