/**
 * Zero-dependency helpers for managing the admin session HttpOnly cookie.
 *
 * Production uses `SameSite=None; Secure; HttpOnly` so the Vercel frontend
 * (`https://bricksmedia.prathameshjadhav.com`) can authenticate cleanly
 * against the Render backend (`https://bricks-media-technical-assessment.onrender.com`).
 * Non-production uses `SameSite=Lax; HttpOnly` for local HTTP development.
 */

export const ADMIN_SESSION_COOKIE = 'polka_admin_session'
export const ADMIN_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 // 24 hours

function isProduction() {
  return process.env.NODE_ENV === 'production'
}

export function parseCookies(cookieHeader) {
  const cookies = {}
  if (typeof cookieHeader !== 'string' || !cookieHeader.trim()) {
    return cookies
  }

  for (const part of cookieHeader.split(';')) {
    const eqIdx = part.indexOf('=')
    if (eqIdx === -1) continue
    const key = part.slice(0, eqIdx).trim()
    const rawValue = part.slice(eqIdx + 1).trim()
    if (!key) continue
    try {
      cookies[key] = decodeURIComponent(rawValue)
    } catch {
      cookies[key] = rawValue
    }
  }

  return cookies
}

export function getAdminSessionCookie(req) {
  const cookies = parseCookies(req.get('cookie') || '')
  const token = cookies[ADMIN_SESSION_COOKIE]
  return typeof token === 'string' && token.trim() ? token.trim() : ''
}

export function buildAdminSessionCookieHeader(
  token,
  { maxAgeSeconds = ADMIN_COOKIE_MAX_AGE_SECONDS } = {},
) {
  const parts = [
    `${ADMIN_SESSION_COOKIE}=${encodeURIComponent(token)}`,
    'Path=/api/admin',
    `Max-Age=${Math.max(0, Math.floor(maxAgeSeconds))}`,
    'HttpOnly',
    isProduction() ? 'SameSite=None' : 'SameSite=Lax',
  ]

  if (isProduction()) {
    parts.push('Secure')
  }

  return parts.join('; ')
}

export function buildClearAdminSessionCookieHeader() {
  const parts = [
    `${ADMIN_SESSION_COOKIE}=`,
    'Path=/api/admin',
    'Max-Age=0',
    'Expires=Thu, 01 Jan 1970 00:00:00 GMT',
    'HttpOnly',
    isProduction() ? 'SameSite=None' : 'SameSite=Lax',
  ]

  if (isProduction()) {
    parts.push('Secure')
  }

  return parts.join('; ')
}
