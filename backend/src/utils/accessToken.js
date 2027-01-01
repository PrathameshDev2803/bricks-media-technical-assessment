import crypto from 'node:crypto'
import { parseCookies } from './adminCookie.js'

export const COLLECTION_ACCESS_COOKIE = 'polka_collection_access'
const TOKEN_TTL_SECONDS = 60 * 60 * 24 * 180 // 180 days
const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const MIN_SECRET_LENGTH = 32
let ephemeralDevSecret = null

function isProduction() {
  return process.env.NODE_ENV === 'production'
}

export function getCollectionAccessCookie(req) {
  const cookies = parseCookies(req.get('cookie') || '')
  const token = cookies[COLLECTION_ACCESS_COOKIE]
  return typeof token === 'string' && token.trim() ? token.trim() : ''
}

export function buildCollectionCookieHeader(
  token,
  { maxAgeSeconds = TOKEN_TTL_SECONDS } = {},
) {
  const parts = [
    `${COLLECTION_ACCESS_COOKIE}=${encodeURIComponent(token)}`,
    'Path=/api/collection-requests',
    `Max-Age=${Math.max(0, Math.floor(maxAgeSeconds))}`,
    'HttpOnly',
    isProduction() ? 'SameSite=None' : 'SameSite=Lax',
  ]
  if (isProduction()) {
    parts.push('Secure')
  }
  return parts.join('; ')
}

export function buildClearCollectionCookieHeader() {
  const parts = [
    `${COLLECTION_ACCESS_COOKIE}=`,
    'Path=/api/collection-requests',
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

export function hasValidSigningSecret() {
  const configured = process.env.COLLECTION_ACCESS_SECRET
  return typeof configured === 'string' && configured.length >= MIN_SECRET_LENGTH
}

export function resolveSigningSecret() {
  const configured = process.env.COLLECTION_ACCESS_SECRET
  if (configured && configured.length >= MIN_SECRET_LENGTH) {
    return configured
  }

  if (process.env.NODE_ENV === 'production') {
    throw new Error(
      `COLLECTION_ACCESS_SECRET environment variable must be configured (at least ${MIN_SECRET_LENGTH} characters) in production.`,
    )
  }

  if (!ephemeralDevSecret) {
    ephemeralDevSecret = crypto.randomBytes(32).toString('hex')
    if (process.env.NODE_ENV !== 'test') {
      console.warn(
        '[auth] COLLECTION_ACCESS_SECRET not set; using an ephemeral dev signing secret (tokens reset on restart).',
      )
    }
  }
  return ephemeralDevSecret
}

function base64UrlEncode(input) {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
}

function base64UrlDecode(input) {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/')
  const padLen = (4 - (padded.length % 4)) % 4
  return Buffer.from(padded + '='.repeat(padLen), 'base64').toString('utf8')
}

export function signCollectionAccessToken({ requestId }) {
  const secret = resolveSigningSecret()
  const nowSec = Math.floor(Date.now() / 1000)
  const payload = {
    sub: requestId,
    scope: 'collection_catalogue',
    iat: nowSec,
    exp: nowSec + TOKEN_TTL_SECONDS,
  }

  const encodedPayload = base64UrlEncode(JSON.stringify(payload))
  const signature = base64UrlEncode(
    crypto.createHmac('sha256', secret).update(encodedPayload).digest(),
  )

  return `${encodedPayload}.${signature}`
}

export function verifyCollectionAccessToken(token) {
  if (typeof token !== 'string') return { valid: false }
  const parts = token.trim().split('.')
  if (parts.length !== 2) return { valid: false }

  const [encodedPayload, providedSig] = parts
  if (!encodedPayload || !providedSig) return { valid: false }

  let secret
  try {
    secret = resolveSigningSecret()
  } catch {
    return { valid: false, error: 'SECRET_MISSING' }
  }

  const expectedSig = base64UrlEncode(
    crypto.createHmac('sha256', secret).update(encodedPayload).digest(),
  )

  const a = Buffer.from(providedSig)
  const b = Buffer.from(expectedSig)
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return { valid: false }
  }

  let payload
  try {
    payload = JSON.parse(base64UrlDecode(encodedPayload))
  } catch {
    return { valid: false }
  }

  const nowSec = Math.floor(Date.now() / 1000)
  if (
    !payload ||
    payload.scope !== 'collection_catalogue' ||
    typeof payload.sub !== 'string' ||
    !UUID_RE.test(payload.sub) ||
    typeof payload.iat !== 'number' ||
    !Number.isInteger(payload.iat) ||
    payload.iat > nowSec + 60 ||
    typeof payload.exp !== 'number' ||
    !Number.isInteger(payload.exp)
  ) {
    return { valid: false, reason: 'invalid' }
  }

  if (payload.exp <= nowSec) {
    return { valid: false, reason: 'expired' }
  }

  if (payload.exp - payload.iat > TOKEN_TTL_SECONDS + 60) {
    return { valid: false, reason: 'invalid' }
  }

  return { valid: true, payload }
}
