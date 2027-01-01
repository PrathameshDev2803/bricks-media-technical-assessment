import crypto from 'node:crypto'

const TOKEN_TTL_SECONDS = 60 * 60 * 24 * 180 // 180 days
let ephemeralDevSecret = null

function resolveSigningSecret() {
  const configured = process.env.COLLECTION_ACCESS_SECRET
  if (configured && configured.length >= 16) {
    return configured
  }

  if (process.env.NODE_ENV === 'production') {
    throw new Error(
      'COLLECTION_ACCESS_SECRET environment variable must be configured (at least 16 characters) in production.',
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
    typeof payload.exp !== 'number' ||
    payload.exp <= nowSec
  ) {
    return { valid: false }
  }

  return { valid: true, payload }
}
