import test from 'node:test'
import assert from 'node:assert/strict'
import {
  generateSessionToken,
  hashPassword,
  hashSessionToken,
  validatePasswordStrength,
  verifyPassword,
} from '../src/utils/password.js'
import {
  escapeLikePattern,
  isValidDateParam,
  isValidUuid,
  resolveRangeStart,
} from '../src/services/adminDataService.js'
import {
  ADMIN_SESSION_COOKIE,
  buildAdminSessionCookieHeader,
  buildClearAdminSessionCookieHeader,
  parseCookies,
} from '../src/utils/adminCookie.js'
import {
  ADMIN_CSRF_HEADER,
  ADMIN_CSRF_VALUE,
  createRequireAdminCsrf,
} from '../src/middleware/adminAuth.js'
import { createApp } from '../src/app.js'

async function withServer(fn) {
  const prevEnv = process.env.NODE_ENV
  process.env.NODE_ENV = 'test'
  const app = createApp()
  const server = app.listen(0)
  await new Promise((resolve) => server.once('listening', resolve))
  const { port } = server.address()
  const baseUrl = `http://127.0.0.1:${port}`

  try {
    await fn(baseUrl)
  } finally {
    await new Promise((resolve) => server.close(resolve))
    process.env.NODE_ENV = prevEnv
  }
}

test('Admin password hashing uses salted scrypt and constant-time verify', () => {
  const h1 = hashPassword('PolkaAdmin1')
  const h2 = hashPassword('PolkaAdmin1')
  assert.ok(h1.startsWith('scrypt$'))
  assert.notEqual(h1, h2) // random salt per hash
  assert.equal(verifyPassword('PolkaAdmin1', h1), true)
  assert.equal(verifyPassword('WrongPassword1', h1), false)
  assert.equal(verifyPassword('PolkaAdmin1', 'plaintext'), false)
})

test('Admin password strength validator enforces length, letter, and number', () => {
  assert.ok(validatePasswordStrength('short1'))
  assert.ok(validatePasswordStrength('onlyletters'))
  assert.ok(validatePasswordStrength('123456789'))
  assert.equal(validatePasswordStrength('PolkaAdmin2027'), '')
})

test('Admin session token hashing is deterministic SHA-256 hex', () => {
  const token = generateSessionToken()
  assert.equal(token.length, 64)
  assert.equal(hashSessionToken(token).length, 64)
  assert.notEqual(hashSessionToken(token), token)
})

test('Admin query helpers validate UUIDs, dates, and ranges', () => {
  assert.equal(isValidUuid('c091676b-4f3d-4b28-960d-c3081a7dceb6'), true)
  assert.equal(isValidUuid('not-a-uuid'), false)
  assert.equal(isValidDateParam('2027-01-01'), true)
  assert.equal(isValidDateParam('01-01-2027'), false)
  assert.equal(resolveRangeStart('7d').days, 7)
  assert.equal(resolveRangeStart('all').start, null)
})

test('POST /api/admin/login rejects malformed credentials with 400', async () => {
  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'not-an-email', password: '' }),
    })
    assert.equal(res.status, 400)
    const body = await res.json()
    assert.equal(body.success, false)
  })
})

test('All protected /api/admin/* endpoints return 401 without session token', async () => {
  const endpoints = [
    ['GET', '/api/admin/me'],
    ['POST', '/api/admin/logout'],
    ['PUT', '/api/admin/change-password'],
    ['GET', '/api/admin/dashboard/stats'],
    ['GET', '/api/admin/dashboard/submissions-over-time'],
    ['GET', '/api/admin/dashboard/recent-submissions'],
    ['GET', '/api/admin/dashboard/recent-activity'],
    ['GET', '/api/admin/enquiries'],
    ['GET', '/api/admin/enquiries/c091676b-4f3d-4b28-960d-c3081a7dceb6'],
    ['PATCH', '/api/admin/enquiries/c091676b-4f3d-4b28-960d-c3081a7dceb6/status'],
    ['GET', '/api/admin/catalogue-access'],
    ['GET', '/api/admin/catalogue-access/c091676b-4f3d-4b28-960d-c3081a7dceb6'],
  ]

  await withServer(async (baseUrl) => {
    for (const [method, path] of endpoints) {
      const res = await fetch(`${baseUrl}${path}`, { method })
      assert.equal(res.status, 401, `Expected 401 for ${method} ${path}`)
    }
  })
})

test('Production CORS allows PATCH and PUT preflight for admin endpoints', async () => {
  const prevEnv = process.env.NODE_ENV
  process.env.NODE_ENV = 'production'
  const app = createApp()
  const server = app.listen(0)
  await new Promise((resolve) => server.once('listening', resolve))
  const { port } = server.address()
  const baseUrl = `http://127.0.0.1:${port}`

  try {
    const res = await fetch(
      `${baseUrl}/api/admin/enquiries/c091676b-4f3d-4b28-960d-c3081a7dceb6/status`,
      {
        method: 'OPTIONS',
        headers: {
          Origin: 'https://bricksmedia.prathameshjadhav.com',
          'Access-Control-Request-Method': 'PATCH',
          'Access-Control-Request-Headers': 'Content-Type, Authorization',
        },
      },
    )
    assert.equal(res.status, 204)
    assert.equal(
      res.headers.get('access-control-allow-origin'),
      'https://bricksmedia.prathameshjadhav.com',
    )
    const methods = res.headers.get('access-control-allow-methods') || ''
    assert.ok(methods.includes('PATCH'))
    assert.ok(methods.includes('PUT'))
    assert.equal(res.headers.get('access-control-allow-credentials'), 'true')
    const headers = (
      res.headers.get('access-control-allow-headers') || ''
    ).toLowerCase()
    assert.ok(headers.includes('x-polka-admin-csrf'))
  } finally {
    await new Promise((resolve) => server.close(resolve))
    process.env.NODE_ENV = prevEnv
  }
})

test('Admin cookie helpers set HttpOnly, SameSite, and Secure flags appropriately', () => {
  const prevEnv = process.env.NODE_ENV
  try {
    process.env.NODE_ENV = 'production'
    const prodCookie = buildAdminSessionCookieHeader('abc123')
    assert.ok(prodCookie.includes(`${ADMIN_SESSION_COOKIE}=abc123`))
    assert.ok(prodCookie.includes('HttpOnly'))
    assert.ok(prodCookie.includes('Secure'))
    assert.ok(prodCookie.includes('SameSite=None'))
    assert.ok(prodCookie.includes('Path=/api/admin'))

    const cleared = buildClearAdminSessionCookieHeader()
    assert.ok(cleared.includes('Max-Age=0'))
    assert.ok(cleared.includes('HttpOnly'))
    assert.ok(cleared.includes('Secure'))

    process.env.NODE_ENV = 'development'
    const devCookie = buildAdminSessionCookieHeader('abc123')
    assert.ok(devCookie.includes('SameSite=Lax'))
    assert.equal(devCookie.includes('Secure'), false)

    const parsed = parseCookies(`foo=bar; ${ADMIN_SESSION_COOKIE}=tok%3D1`)
    assert.equal(parsed[ADMIN_SESSION_COOKIE], 'tok=1')
  } finally {
    process.env.NODE_ENV = prevEnv
  }
})

test('CSRF middleware blocks cookie-authenticated writes without valid Origin and header', () => {
  const middleware = createRequireAdminCsrf(() => [
    'https://bricksmedia.prathameshjadhav.com',
  ])

  function runMock({ method, origin, csrf, authSource = 'cookie' }) {
    let statusCode = 200
    let body = null
    let nextCalled = false
    const req = {
      method,
      admin: { authSource },
      get(name) {
        const lower = name.toLowerCase()
        if (lower === 'origin') return origin
        if (lower === ADMIN_CSRF_HEADER) return csrf
        return ''
      },
    }
    const res = {
      status(code) {
        statusCode = code
        return this
      },
      json(payload) {
        body = payload
        return this
      },
    }
    middleware(req, res, () => {
      nextCalled = true
    })
    return { statusCode, body, nextCalled }
  }

  // Bad origin rejected
  const badOrigin = runMock({
    method: 'PATCH',
    origin: 'https://evil.example',
    csrf: ADMIN_CSRF_VALUE,
  })
  assert.equal(badOrigin.statusCode, 403)
  assert.equal(badOrigin.nextCalled, false)

  // Missing custom CSRF header rejected
  const missingHeader = runMock({
    method: 'PATCH',
    origin: 'https://bricksmedia.prathameshjadhav.com',
    csrf: '',
  })
  assert.equal(missingHeader.statusCode, 403)
  assert.equal(missingHeader.nextCalled, false)

  // Valid Origin + header passes
  const valid = runMock({
    method: 'PATCH',
    origin: 'https://bricksmedia.prathameshjadhav.com',
    csrf: ADMIN_CSRF_VALUE,
  })
  assert.equal(valid.nextCalled, true)

  // GET safe method passes
  const safeGet = runMock({ method: 'GET', origin: '', csrf: '' })
  assert.equal(safeGet.nextCalled, true)
})

test('No public admin registration endpoint exists', async () => {
  await withServer(async (baseUrl) => {
    const res1 = await fetch(`${baseUrl}/api/admin/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'attacker@example.com',
        password: 'Password123',
      }),
    })
    assert.ok(res1.status === 401 || res1.status === 404)

    const res2 = await fetch(`${baseUrl}/api/admin/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'attacker@example.com',
        password: 'Password123',
      }),
    })
    assert.ok(res2.status === 401 || res2.status === 404)
  })
})

test('POST /api/admin/login enforces brute-force rate limit (429 after 10 failures)', async () => {
  await withServer(async (baseUrl) => {
    let lastStatus = 0
    for (let i = 0; i < 11; i += 1) {
      const res = await fetch(`${baseUrl}/api/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'not-valid', password: '' }),
      })
      lastStatus = res.status
    }
    assert.equal(lastStatus, 429)
  })
})

test('escapeLikePattern escapes SQL LIKE wildcard characters', () => {
  assert.equal(escapeLikePattern('100%_test\\a'), '100\\%\\_test\\\\a')
})
