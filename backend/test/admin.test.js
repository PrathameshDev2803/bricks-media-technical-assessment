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
  clampLimit,
  clampPage,
  escapeLikePattern,
  isValidDateParam,
  isValidUuid,
  resolveRangeStart,
} from '../src/services/adminDataService.js'
import {
  ADMIN_SESSION_COOKIE,
  buildAdminSessionCookieHeader,
  buildClearAdminSessionCookieHeader,
  hasDuplicateAdminSessionCookie,
  parseCookies,
} from '../src/utils/adminCookie.js'
import {
  ADMIN_CSRF_HEADER,
  ADMIN_CSRF_VALUE,
  createRequireAdminCsrf,
  createRequireLoginCsrf,
} from '../src/middleware/adminAuth.js'
import {
  isLocalhostDatabaseUrl,
  resolveDatabaseSslConfig,
} from '../src/config/database.js'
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

test('verifyPassword rejects malformed, non-hex, short, and oversized inputs', () => {
  assert.equal(verifyPassword('anything', 'scrypt$abc$nothex'), false)
  assert.equal(
    verifyPassword('anything', `scrypt$${'a'.repeat(32)}$nothex`),
    false,
  )
  assert.equal(
    verifyPassword('anything', `scrypt$${'a'.repeat(32)}$${'b'.repeat(16)}`),
    false,
  )
  assert.equal(
    verifyPassword('anything', `scrypt$short$${'b'.repeat(128)}`),
    false,
  )
  const validHash = hashPassword('PolkaAdmin1')
  assert.equal(verifyPassword('a'.repeat(129), validHash), false)
  assert.equal(verifyPassword('PolkaAdmin1', validHash), true)
})

test('parseCookies keeps first occurrence and detects duplicate admin session cookies', () => {
  const parsed = parseCookies(
    `${ADMIN_SESSION_COOKIE}=first; ${ADMIN_SESSION_COOKIE}=second`,
  )
  assert.equal(parsed[ADMIN_SESSION_COOKIE], 'first')

  const dupReq = {
    get: (name) =>
      name.toLowerCase() === 'cookie'
        ? `${ADMIN_SESSION_COOKIE}=first; ${ADMIN_SESSION_COOKIE}=`
        : '',
  }
  assert.equal(hasDuplicateAdminSessionCookie(dupReq), true)

  const singleReq = {
    get: (name) =>
      name.toLowerCase() === 'cookie' ? `${ADMIN_SESSION_COOKIE}=only` : '',
  }
  assert.equal(hasDuplicateAdminSessionCookie(singleReq), false)
})

test('Duplicate session cookie is rejected with 401 and Cache-Control: no-store header is set', async () => {
  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/admin/me`, {
      headers: {
        Cookie: `${ADMIN_SESSION_COOKIE}=abc; ${ADMIN_SESSION_COOKIE}=`,
        Authorization: 'Bearer should-not-fallback',
      },
    })
    assert.equal(res.status, 401)
    assert.ok((res.headers.get('cache-control') || '').includes('no-store'))
    assert.ok((res.headers.get('vary') || '').includes('Cookie'))
    assert.equal(res.headers.get('etag'), null)
  })
})

test('Login CSRF middleware rejects foreign Origin and missing CSRF header from browser Origin', () => {
  const mw = createRequireLoginCsrf(() => [
    'https://bricksmedia.prathameshjadhav.com',
  ])
  function run(origin, csrf) {
    let code = 200
    let called = false
    mw(
      {
        get(n) {
          const l = n.toLowerCase()
          if (l === 'origin') return origin
          if (l === ADMIN_CSRF_HEADER) return csrf
          return ''
        },
      },
      {
        status(c) {
          code = c
          return this
        },
        json() {
          return this
        },
      },
      () => {
        called = true
      },
    )
    return { code, called }
  }
  assert.equal(run('https://evil.example', '1').code, 403)
  assert.equal(run('https://bricksmedia.prathameshjadhav.com', '').code, 403)
  assert.equal(run('https://bricksmedia.prathameshjadhav.com', '1').called, true)
  assert.equal(run('', '').called, true)
})

test('resolveRangeStart resists prototype keys, isValidDateParam checks calendar, and pagination clamps', () => {
  assert.equal(resolveRangeStart('toString').key, '30d')
  assert.equal(resolveRangeStart('constructor').days, 30)
  assert.equal(resolveRangeStart('__proto__').days, 30)
  assert.equal(isValidDateParam('2025-02-31'), false)
  assert.equal(isValidDateParam('2025-13-01'), false)
  assert.equal(isValidDateParam('2024-02-29'), true)
  assert.equal(isValidDateParam(' 2025-01-15 '), true)
  assert.equal(clampPage('9007199254740991'), 10000)
  assert.equal(clampPage('-5'), 1)
  assert.equal(clampLimit('0', 10, 50), 1)
  assert.equal(clampLimit('999', 10, 50), 50)
})

test('Database SSL detection checks strict hostname and verifies TLS certificates by default', () => {
  assert.equal(isLocalhostDatabaseUrl('postgres://u:p@localhost:5432/db'), true)
  assert.equal(isLocalhostDatabaseUrl('postgres://u:p@127.0.0.1:5432/db'), true)
  assert.equal(
    isLocalhostDatabaseUrl('postgres://localhost:p@remote.supabase.com:5432/db'),
    false,
  )
  assert.equal(
    isLocalhostDatabaseUrl('postgres://u:p@remote.supabase.com:5432/localhost'),
    false,
  )
  assert.equal(
    resolveDatabaseSslConfig('postgres://u:p@localhost:5432/db', {}),
    false,
  )
  assert.deepEqual(
    resolveDatabaseSslConfig('postgres://u:p@remote.supabase.com:5432/db', {}),
    { rejectUnauthorized: true },
  )
  assert.deepEqual(
    resolveDatabaseSslConfig('postgres://u:p@remote.supabase.com:5432/db', {
      DATABASE_SSL_REJECT_UNAUTHORIZED: 'false',
    }),
    { rejectUnauthorized: false },
  )
  const pinned = resolveDatabaseSslConfig(
    'postgres://u:p@remote.supabase.com:5432/db',
    {
      DATABASE_SSL_CA: 'LINE1\\nLINE2',
      DATABASE_SSL_REJECT_UNAUTHORIZED: 'false',
    },
  )
  assert.equal(pinned.rejectUnauthorized, true)
  assert.equal(pinned.ca, 'LINE1\nLINE2')
})

test('Explicit FRONTEND_URL overrides hardcoded PRODUCTION_ORIGINS in production', async () => {
  const prevEnv = process.env.NODE_ENV
  const prevFront = process.env.FRONTEND_URL
  const prevCors = process.env.CORS_ORIGIN
  process.env.NODE_ENV = 'production'
  process.env.FRONTEND_URL = 'https://only-this.example.com'
  delete process.env.CORS_ORIGIN
  const app = createApp()
  const server = app.listen(0)
  await new Promise((resolve) => server.once('listening', resolve))
  const { port } = server.address()
  const baseUrl = `http://127.0.0.1:${port}`
  try {
    const blocked = await fetch(`${baseUrl}/api/health`, {
      headers: { Origin: 'https://bricks-media-technical-assessment.vercel.app' },
    })
    assert.equal(blocked.status, 403)
    const allowed = await fetch(`${baseUrl}/api/health`, {
      headers: { Origin: 'https://only-this.example.com' },
    })
    assert.equal(allowed.status, 200)
  } finally {
    await new Promise((resolve) => server.close(resolve))
    process.env.NODE_ENV = prevEnv
    if (prevFront === undefined) delete process.env.FRONTEND_URL
    else process.env.FRONTEND_URL = prevFront
    if (prevCors === undefined) delete process.env.CORS_ORIGIN
    else process.env.CORS_ORIGIN = prevCors
  }
})
