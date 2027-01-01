import { findActiveSessionByToken } from '../services/adminAuthService.js'
import {
  buildClearAdminSessionCookieHeader,
  getAdminSessionCookie,
  hasDuplicateAdminSessionCookie,
} from '../utils/adminCookie.js'

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS'])
export const ADMIN_CSRF_HEADER = 'x-polka-admin-csrf'
export const ADMIN_CSRF_VALUE = '1'

function normaliseOrigin(origin) {
  return origin
    .trim()
    .replace(/^['"]+|['"]+$/g, '')
    .replace(/\/+$/, '')
    .toLowerCase()
}

export function noStoreHeaders(_req, res, next) {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private')
  res.setHeader('Pragma', 'no-cache')
  res.setHeader('Vary', 'Cookie, Authorization, Origin')
  return next()
}

export function createRequireLoginCsrf(getAllowedOrigins) {
  return function requireLoginCsrf(req, res, next) {
    const origin = req.get('origin') || ''
    const csrfHeader = req.get(ADMIN_CSRF_HEADER) || ''
    const allowed =
      typeof getAllowedOrigins === 'function' ? getAllowedOrigins() : []

    // Browser cross-origin requests always carry Origin; enforce both allowlist and custom CSRF header.
    if (origin) {
      if (!allowed.includes(normaliseOrigin(origin))) {
        return res.status(403).json({
          success: false,
          message: 'Cross-site sign-in request blocked by CSRF protection.',
        })
      }
      if (csrfHeader !== ADMIN_CSRF_VALUE) {
        return res.status(403).json({
          success: false,
          message: 'Missing required CSRF protection header.',
        })
      }
    }

    return next()
  }
}

export function createRequireAdminCsrf(getAllowedOrigins) {
  return function requireAdminCsrf(req, res, next) {
    if (SAFE_METHODS.has(req.method) || req.admin?.authSource !== 'cookie') {
      return next()
    }

    const origin = req.get('origin') || ''
    const csrfHeader = req.get(ADMIN_CSRF_HEADER) || ''
    const allowed =
      typeof getAllowedOrigins === 'function' ? getAllowedOrigins() : []

    if (!origin || !allowed.includes(normaliseOrigin(origin))) {
      return res.status(403).json({
        success: false,
        message: 'Cross-site request blocked by CSRF protection.',
      })
    }

    if (csrfHeader !== ADMIN_CSRF_VALUE) {
      return res.status(403).json({
        success: false,
        message: 'Missing required CSRF protection header.',
      })
    }

    return next()
  }
}

export async function requireAdminAuth(req, res, next) {
  try {
    // Reject cookie-tossing / duplicate session cookies before inspecting Authorization header
    if (hasDuplicateAdminSessionCookie(req)) {
      res.setHeader('Set-Cookie', buildClearAdminSessionCookieHeader())
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please sign in.',
      })
    }

    const cookieToken = getAdminSessionCookie(req)
    const authHeader = req.get('authorization') || ''
    const match = /^Bearer\s+(.+)$/i.exec(authHeader)
    const bearerToken = match ? match[1].trim() : ''

    const token = cookieToken || bearerToken
    const authSource = cookieToken ? 'cookie' : bearerToken ? 'bearer' : ''

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please sign in.',
      })
    }

    const session = await findActiveSessionByToken(token)
    if (!session) {
      if (cookieToken) {
        res.setHeader('Set-Cookie', buildClearAdminSessionCookieHeader())
      }
      return res.status(401).json({
        success: false,
        message: 'Your session has expired. Please sign in again.',
      })
    }

    req.admin = {
      id: session.admin_id,
      name: session.admin_name,
      email: session.admin_email,
      sessionId: session.session_id,
      token,
      authSource,
    }
    return next()
  } catch (error) {
    return next(error)
  }
}
