import test from 'node:test'
import assert from 'node:assert/strict'
import crypto from 'node:crypto'
import { validateCollectionRequestBody } from '../src/validators/collectionRequestValidator.js'
import {
  COLLECTION_ACCESS_COOKIE,
  buildCollectionCookieHeader,
  signCollectionAccessToken,
  verifyCollectionAccessToken,
} from '../src/utils/accessToken.js'
import { createApp } from '../src/app.js'

const VALID_REQUEST = {
  fullName: 'Aarav Mehta',
  phone: '9876543210',
  email: 'aarav@example.com',
}

async function withServer(envOverrides, fn) {
  const prevNodeEnv = process.env.NODE_ENV
  const prevSecret = process.env.COLLECTION_ACCESS_SECRET
  const prevDbUrl = process.env.DATABASE_URL

  process.env.NODE_ENV = envOverrides.NODE_ENV ?? 'test'
  process.env.COLLECTION_ACCESS_SECRET =
    envOverrides.COLLECTION_ACCESS_SECRET ??
    'test-signing-secret-at-least-32-chars'
  if (envOverrides.DATABASE_URL === null) {
    delete process.env.DATABASE_URL
  }

  const app = createApp()
  const server = app.listen(0)
  await new Promise((resolve) => server.once('listening', resolve))
  const { port } = server.address()
  const baseUrl = `http://127.0.0.1:${port}`

  try {
    await fn(baseUrl)
  } finally {
    await new Promise((resolve) => server.close(resolve))
    process.env.NODE_ENV = prevNodeEnv
    if (prevSecret === undefined) delete process.env.COLLECTION_ACCESS_SECRET
    else process.env.COLLECTION_ACCESS_SECRET = prevSecret
    if (prevDbUrl === undefined) delete process.env.DATABASE_URL
    else process.env.DATABASE_URL = prevDbUrl
  }
}

test('Collection validator rejects empty submission', () => {
  const res = validateCollectionRequestBody({})
  assert.equal(res.valid, false)
  assert.ok(res.errors.fullName)
  assert.ok(res.errors.phone)
  assert.ok(res.errors.email)
})

test('Collection validator rejects invalid phone and email', () => {
  const badPhone = validateCollectionRequestBody({
    ...VALID_REQUEST,
    phone: '5123456789',
  })
  assert.equal(badPhone.valid, false)
  assert.ok(badPhone.errors.phone)

  const badEmail = validateCollectionRequestBody({
    ...VALID_REQUEST,
    email: 'aarav@gmail',
  })
  assert.equal(badEmail.valid, false)
  assert.ok(badEmail.errors.email)
})

test('Collection validator rejects invalid names, phones, and emails strictly', () => {
  const numericName = validateCollectionRequestBody({
    ...VALID_REQUEST,
    fullName: '123456',
  })
  assert.equal(numericName.valid, false)
  assert.ok(numericName.errors.fullName)

  const symbolName = validateCollectionRequestBody({
    ...VALID_REQUEST,
    fullName: '@@@!!!',
  })
  assert.equal(symbolName.valid, false)
  assert.ok(symbolName.errors.fullName)

  const shortPhone = validateCollectionRequestBody({
    ...VALID_REQUEST,
    phone: '987654321',
  })
  assert.equal(shortPhone.valid, false)
  assert.ok(shortPhone.errors.phone)

  const longPhone = validateCollectionRequestBody({
    ...VALID_REQUEST,
    phone: '98765432101',
  })
  assert.equal(longPhone.valid, false)
  assert.ok(longPhone.errors.phone)

  const alphaPhone = validateCollectionRequestBody({
    ...VALID_REQUEST,
    phone: '98765ABCDE',
  })
  assert.equal(alphaPhone.valid, false)
  assert.ok(alphaPhone.errors.phone)

  const landlinePhone = validateCollectionRequestBody({
    ...VALID_REQUEST,
    phone: '0221234567',
  })
  assert.equal(landlinePhone.valid, false)
  assert.ok(landlinePhone.errors.phone)

  const badEmails = [
    'person@',
    '@gmail.com',
    'person@gmail',
    'person gmail.com',
    'person@@gmail.com',
    'person..name@gmail.com',
  ]
  for (const email of badEmails) {
    const res = validateCollectionRequestBody({ ...VALID_REQUEST, email })
    assert.equal(res.valid, false, `Expected email rejected: ${email}`)
    assert.ok(res.errors.email)
  }
})

test('Collection validator accepts valid +91 and 91 Indian mobiles and international names', () => {
  const withPlus = validateCollectionRequestBody({
    fullName: "Renée O'Connor-Sharma",
    phone: '+91 98765 43210',
    email: 'renee.sharma@company.in',
  })
  assert.equal(withPlus.valid, true)
  assert.equal(withPlus.data.phone, '+919876543210')

  const withPrefix = validateCollectionRequestBody({
    fullName: 'Aarav Mehta',
    phone: '918765432109',
    email: 'contact@polkacollective.com',
  })
  assert.equal(withPrefix.valid, true)
  assert.equal(withPrefix.data.phone, '+918765432109')
})

test('Collection validator normalises valid Indian mobile to E.164', () => {
  const res = validateCollectionRequestBody({
    fullName: '  Aarav Mehta  ',
    phone: '9876543210',
    email: '  AARAV@Example.COM ',
  })
  assert.equal(res.valid, true)
  assert.equal(res.data.fullName, 'Aarav Mehta')
  assert.equal(res.data.phone, '+919876543210')
  assert.equal(res.data.email, 'aarav@example.com')
})

test('Collection validator blocks honeypot spam', () => {
  const res = validateCollectionRequestBody({
    ...VALID_REQUEST,
    website: 'https://bot.example',
  })
  assert.equal(res.valid, false)
  assert.equal(res.spam, true)
})

test('Access token signs, verifies, and rejects tampered/malformed tokens', () => {
  process.env.COLLECTION_ACCESS_SECRET = 'test-signing-secret-at-least-32-chars'
  const token = signCollectionAccessToken({
    requestId: 'c091676b-4f3d-4b28-960d-c3081a7dceb6',
  })
  assert.equal(verifyCollectionAccessToken(token).valid, true)
  assert.equal(verifyCollectionAccessToken(`${token}x`).valid, false)
  assert.equal(verifyCollectionAccessToken('not-a-token').valid, false)
  assert.equal(verifyCollectionAccessToken('').valid, false)
  // Non-UUID subject rejected even when properly signed
  const badSub = signCollectionAccessToken({ requestId: 'not-a-uuid' })
  assert.equal(verifyCollectionAccessToken(badSub).valid, false)
})

test('POST /api/collection-requests rejects invalid body with 400', async () => {
  await withServer({}, async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/collection-requests`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fullName: '  ', phone: '12345', email: 'bad' }),
    })
    const body = await res.json()
    assert.equal(res.status, 400)
    assert.equal(body.success, false)
    assert.ok(body.errors.fullName)
    assert.ok(body.errors.phone)
    assert.ok(body.errors.email)
  })
})

test('POST /api/collection-requests returns clean 500 when DB unavailable', async () => {
  await withServer({ DATABASE_URL: null }, async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/collection-requests`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(VALID_REQUEST),
    })
    const body = await res.json()
    assert.equal(res.status, 500)
    assert.equal(body.success, false)
    assert.equal(body.data, undefined)
  })
})

test('GET /api/collection-requests/verify grants valid token and denies missing/bad token', async () => {
  await withServer({}, async (baseUrl) => {
    const missing = await fetch(`${baseUrl}/api/collection-requests/verify`)
    assert.equal(missing.status, 401)

    const bad = await fetch(`${baseUrl}/api/collection-requests/verify`, {
      headers: { Authorization: 'Bearer fake.token' },
    })
    assert.equal(bad.status, 401)

    const token = signCollectionAccessToken({
      requestId: 'c091676b-4f3d-4b28-960d-c3081a7dceb6',
    })
    const ok = await fetch(`${baseUrl}/api/collection-requests/verify`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    const okBody = await ok.json()
    assert.equal(ok.status, 200)
    assert.equal(okBody.granted, true)
    assert.ok((ok.headers.get('cache-control') || '').includes('no-store'))
  })
})

test('Production CORS allows preflight to /api/collection-requests', async () => {
  await withServer({ NODE_ENV: 'production' }, async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/collection-requests`, {
      method: 'OPTIONS',
      headers: {
        Origin: 'https://bricksmedia.prathameshjadhav.com',
        'Access-Control-Request-Method': 'POST',
        'Access-Control-Request-Headers': 'Content-Type, Authorization',
      },
    })
    assert.equal(res.status, 204)
    assert.equal(
      res.headers.get('access-control-allow-origin'),
      'https://bricksmedia.prathameshjadhav.com',
    )
  })
})

function signExpiredToken(secret) {
  const past = Math.floor(Date.now() / 1000) - 3600
  const payload = {
    sub: 'c091676b-4f3d-4b28-960d-c3081a7dceb6',
    scope: 'collection_catalogue',
    iat: past - 60,
    exp: past,
  }
  const encoded = Buffer.from(JSON.stringify(payload))
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
  const sig = Buffer.from(
    crypto.createHmac('sha256', secret).update(encoded).digest(),
  )
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
  return `${encoded}.${sig}`
}

test('GET /api/collection-requests/catalogue.pdf blocks unauthorised, tampered, and expired tokens', async () => {
  const secret = 'test-signing-secret-at-least-32-chars'
  await withServer({ COLLECTION_ACCESS_SECRET: secret }, async (baseUrl) => {
    const missing = await fetch(`${baseUrl}/api/collection-requests/catalogue.pdf`)
    assert.equal(missing.status, 401)
    assert.equal(
      (missing.headers.get('content-type') || '').includes('application/pdf'),
      false,
    )

    const bad = await fetch(`${baseUrl}/api/collection-requests/catalogue.pdf`, {
      headers: { Authorization: 'Bearer fake.token' },
    })
    assert.equal(bad.status, 401)

    const expired = await fetch(
      `${baseUrl}/api/collection-requests/catalogue.pdf`,
      {
        headers: { Authorization: `Bearer ${signExpiredToken(secret)}` },
      },
    )
    assert.equal(expired.status, 401)
    const expBody = await expired.json()
    assert.equal(expBody.expired, true)
    assert.equal(expBody.code, 'TOKEN_EXPIRED')
  })
})

test('GET /api/collection-requests/catalogue.pdf streams private PDF with HttpOnly cookie, Bearer, and Range support', async () => {
  const secret = 'test-signing-secret-at-least-32-chars'
  await withServer({ COLLECTION_ACCESS_SECRET: secret }, async (baseUrl) => {
    const token = signCollectionAccessToken({
      requestId: 'c091676b-4f3d-4b28-960d-c3081a7dceb6',
    })

    // Valid Bearer full response
    const full = await fetch(`${baseUrl}/api/collection-requests/catalogue.pdf`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    assert.equal(full.status, 200)
    assert.equal(full.headers.get('content-type'), 'application/pdf')
    assert.ok((full.headers.get('cache-control') || '').includes('no-store'))
    assert.ok(
      (full.headers.get('content-disposition') || '').startsWith('inline'),
    )
    assert.equal(full.headers.get('x-content-type-options'), 'nosniff')
    const bytes = new Uint8Array(await full.arrayBuffer())
    assert.equal(bytes.length, 2575270)
    assert.equal(Buffer.from(bytes.slice(0, 5)).toString('ascii'), '%PDF-')

    // Valid HttpOnly cookie + HTTP Range request
    const partial = await fetch(
      `${baseUrl}/api/collection-requests/catalogue.pdf`,
      {
        headers: {
          Cookie: `${COLLECTION_ACCESS_COOKIE}=${encodeURIComponent(token)}`,
          Range: 'bytes=0-1023',
        },
      },
    )
    assert.equal(partial.status, 206)
    assert.equal(partial.headers.get('content-range'), 'bytes 0-1023/2575270')
    const slice = new Uint8Array(await partial.arrayBuffer())
    assert.equal(slice.length, 1024)

    // Unsatisfiable range returns 416
    const badRange = await fetch(
      `${baseUrl}/api/collection-requests/catalogue.pdf`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          Range: 'bytes=99999999-100000000',
        },
      },
    )
    assert.equal(badRange.status, 416)
  })
})

test('Collection cookie helper sets HttpOnly, Path, SameSite, and Secure in production', () => {
  const prevEnv = process.env.NODE_ENV
  try {
    process.env.NODE_ENV = 'production'
    const hdr = buildCollectionCookieHeader('tok.sig')
    assert.ok(hdr.includes(`${COLLECTION_ACCESS_COOKIE}=tok.sig`))
    assert.ok(hdr.includes('HttpOnly'))
    assert.ok(hdr.includes('Secure'))
    assert.ok(hdr.includes('SameSite=None'))
    assert.ok(hdr.includes('Path=/api/collection-requests'))
  } finally {
    process.env.NODE_ENV = prevEnv
  }
})
