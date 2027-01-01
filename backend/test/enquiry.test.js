import test from 'node:test'
import assert from 'node:assert/strict'
import {
  isValidEmail,
  normaliseIndianMobile,
  validateEnquiryBody,
} from '../src/validators/enquiryValidator.js'
import { createApp } from '../src/app.js'

const VALID_PAYLOAD = {
  name: 'Aarav Mehta',
  companyName: 'Example Technologies',
  email: 'aarav@company.in',
  phone: '9876543210',
  occasion: 'Festive Gifting',
  quantityRequired: '100 - 250',
  budgetPerHamper: 1500,
  message: 'We need customised hampers for our employees.',
  privacyConsent: true,
}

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

test('Email validation accepts legitimate addresses and rejects malformed ones', () => {
  assert.equal(isValidEmail('person@gmail.com'), true)
  assert.equal(isValidEmail('hello@company.in'), true)
  assert.equal(isValidEmail('contact@polkacollective.com'), true)

  assert.equal(isValidEmail('person@'), false)
  assert.equal(isValidEmail('@gmail.com'), false)
  assert.equal(isValidEmail('person@gmail'), false)
  assert.equal(isValidEmail('person gmail.com'), false)
  assert.equal(isValidEmail('person@@gmail.com'), false)
  assert.equal(isValidEmail('person..name@gmail.com'), false)
  assert.equal(isValidEmail(''), false)
  assert.equal(isValidEmail('a'.repeat(250) + '@x.com'), false)
})

test('Indian mobile validation enforces 10-digit [6-9] and normalises to E.164', () => {
  assert.equal(normaliseIndianMobile('9876543210'), '+919876543210')
  assert.equal(normaliseIndianMobile('8765432109'), '+918765432109')
  assert.equal(normaliseIndianMobile('+919876543210'), '+919876543210')
  assert.equal(normaliseIndianMobile('919876543210'), '+919876543210')
  assert.equal(normaliseIndianMobile('+91 98765-43210'), '+919876543210')

  assert.equal(normaliseIndianMobile('987654321'), null)
  assert.equal(normaliseIndianMobile('98765432101'), null)
  assert.equal(normaliseIndianMobile('5876543210'), null)
  assert.equal(normaliseIndianMobile('1234567890'), null)
  assert.equal(normaliseIndianMobile('98765ABCDE'), null)
  assert.equal(normaliseIndianMobile('+1 415 555 0100'), null)
})

test('Test 1 — Empty body fails all required fields', () => {
  const result = validateEnquiryBody({})
  assert.equal(result.valid, false)
  assert.ok(result.errors.name)
  assert.ok(result.errors.companyName)
  assert.ok(result.errors.email)
  assert.ok(result.errors.phone)
  assert.ok(result.errors.occasion)
  assert.ok(result.errors.quantityRequired)
  assert.ok(result.errors.budgetPerHamper)
  assert.ok(result.errors.privacyConsent)
  assert.equal(result.errors.message, undefined)
})

test('Test 2 — Missing / whitespace company name is rejected', () => {
  const result = validateEnquiryBody({ ...VALID_PAYLOAD, companyName: '   ' })
  assert.equal(result.valid, false)
  assert.equal(result.errors.companyName, 'Please enter your company name.')
})

test('Test 3 — Invalid email is rejected', () => {
  const result = validateEnquiryBody({ ...VALID_PAYLOAD, email: 'john@gmail' })
  assert.equal(result.valid, false)
  assert.equal(result.errors.email, 'Please enter a valid email address.')
})

test('Test 4 & 5 — Phone validation rejects invalid and normalises valid', () => {
  const bad = validateEnquiryBody({ ...VALID_PAYLOAD, phone: '1234567890' })
  assert.equal(bad.valid, false)
  assert.equal(
    bad.errors.phone,
    'Please enter a valid 10-digit Indian mobile number.',
  )

  const ok = validateEnquiryBody({ ...VALID_PAYLOAD, phone: '9876543210' })
  assert.equal(ok.valid, true)
  assert.equal(ok.data.phone, '+919876543210')
})

test('Test 6 & 7 — Missing or tampered occasion / quantity rejected', () => {
  const badOccasion = validateEnquiryBody({
    ...VALID_PAYLOAD,
    occasion: 'Fake Occasion',
  })
  assert.equal(badOccasion.valid, false)
  assert.equal(badOccasion.errors.occasion, 'Please select an occasion.')

  const badQty = validateEnquiryBody({
    ...VALID_PAYLOAD,
    quantityRequired: '1 - 5',
  })
  assert.equal(badQty.valid, false)
  assert.equal(
    badQty.errors.quantityRequired,
    'Please select the required quantity.',
  )
})

test('Test 8 — Invalid budgets rejected (empty, zero, negative, alpha, Infinity, NaN)', () => {
  for (const badBudget of ['', 0, -100, 'abc', Number.POSITIVE_INFINITY, Number.NaN]) {
    const res = validateEnquiryBody({
      ...VALID_PAYLOAD,
      budgetPerHamper: badBudget,
    })
    assert.equal(res.valid, false, `Expected budget=${String(badBudget)} to fail`)
    assert.ok(res.errors.budgetPerHamper)
  }
})

test('Test 9 — Empty optional message is allowed', () => {
  const res = validateEnquiryBody({ ...VALID_PAYLOAD, message: '   ' })
  assert.equal(res.valid, true)
  assert.equal(res.data.message, null)
})

test('Test 10 — Unchecked privacy consent is rejected', () => {
  const res = validateEnquiryBody({ ...VALID_PAYLOAD, privacyConsent: false })
  assert.equal(res.valid, false)
  assert.equal(
    res.errors.privacyConsent,
    'Please agree to the Privacy Policy before submitting your enquiry.',
  )
})

test('Honeypot field blocks automated spam', () => {
  const res = validateEnquiryBody({
    ...VALID_PAYLOAD,
    website: 'https://spam.example',
  })
  assert.equal(res.valid, false)
  assert.equal(res.spam, true)
})

test('Test 13 — Direct HTTP API rejects invalid payload with 400 and structured errors', async () => {
  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Aarav',
        companyName: '',
        email: 'john@gmail',
        phone: '1234567890',
        occasion: 'Invalid',
        quantityRequired: '',
        budgetPerHamper: 0,
        privacyConsent: false,
      }),
    })
    const body = await res.json()
    assert.equal(res.status, 400)
    assert.equal(body.success, false)
    assert.ok(body.errors.companyName)
    assert.ok(body.errors.email)
    assert.ok(body.errors.phone)
    assert.ok(body.errors.occasion)
    assert.ok(body.errors.quantityRequired)
    assert.ok(body.errors.budgetPerHamper)
    assert.ok(body.errors.privacyConsent)
  })
})

test('Test 12 — Database unavailable returns clean 500 without leaking secrets', async () => {
  const prevDbUrl = process.env.DATABASE_URL
  delete process.env.DATABASE_URL

  try {
    await withServer(async (baseUrl) => {
      const res = await fetch(`${baseUrl}/api/enquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(VALID_PAYLOAD),
      })
      const body = await res.json()
      assert.equal(res.status, 500)
      assert.equal(body.success, false)
      assert.equal(body.message, 'Unable to process your enquiry at this time.')
      assert.equal(JSON.stringify(body).includes('DATABASE_URL'), false)
      assert.equal(JSON.stringify(body).includes('SELECT'), false)
    })
  } finally {
    if (prevDbUrl !== undefined) {
      process.env.DATABASE_URL = prevDbUrl
    }
  }
})

test('Health endpoint returns 200 ok', async () => {
  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/health`)
    const body = await res.json()
    assert.equal(res.status, 200)
    assert.equal(body.status, 'ok')
  })
})
