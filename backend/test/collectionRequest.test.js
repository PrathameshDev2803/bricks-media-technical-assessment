import test from 'node:test'
import assert from 'node:assert/strict'
import { validateCollectionRequestBody } from '../src/validators/collectionRequestValidator.js'
import {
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
  const token = signCollectionAccessToken({ requestId: 'req-uuid-123' })
  assert.equal(verifyCollectionAccessToken(token).valid, true)
  assert.equal(verifyCollectionAccessToken(`${token}x`).valid, false)
  assert.equal(verifyCollectionAccessToken('not-a-token').valid, false)
  assert.equal(verifyCollectionAccessToken('').valid, false)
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

    const token = signCollectionAccessToken({ requestId: 'req-uuid-123' })
    const ok = await fetch(`${baseUrl}/api/collection-requests/verify`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    const okBody = await ok.json()
    assert.equal(ok.status, 200)
    assert.equal(okBody.granted, true)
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
