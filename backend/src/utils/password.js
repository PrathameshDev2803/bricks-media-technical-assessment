import crypto from 'node:crypto'

const SCRYPT_KEYLEN = 64
const SALT_BYTES = 16

/**
 * Hashes a plaintext password using Node's built-in scrypt with a random salt.
 * Stored format: `scrypt$<saltHex>$<hashHex>`
 */
export function hashPassword(password) {
  if (typeof password !== 'string' || password.length === 0) {
    throw new Error('Password must be a non-empty string.')
  }
  const salt = crypto.randomBytes(SALT_BYTES).toString('hex')
  const derived = crypto.scryptSync(password, salt, SCRYPT_KEYLEN).toString('hex')
  return `scrypt$${salt}$${derived}`
}

/**
 * Verifies a plaintext password against a stored scrypt hash using constant-time comparison.
 */
export function verifyPassword(password, storedHash) {
  if (
    typeof password !== 'string' ||
    typeof storedHash !== 'string' ||
    !storedHash.startsWith('scrypt$')
  ) {
    return false
  }

  const parts = storedHash.split('$')
  if (parts.length !== 3) return false

  const [, salt, hashHex] = parts
  if (!salt || !hashHex) return false

  let expected
  try {
    expected = Buffer.from(hashHex, 'hex')
  } catch {
    return false
  }

  const derived = crypto.scryptSync(password, salt, expected.length)
  if (derived.length !== expected.length) return false

  return crypto.timingSafeEqual(derived, expected)
}

/**
 * Practical password-strength validator for admin passwords.
 */
export function validatePasswordStrength(password) {
  if (typeof password !== 'string' || password.length < 8) {
    return 'Password must be at least 8 characters long.'
  }
  if (password.length > 128) {
    return 'Password must be 128 characters or fewer.'
  }
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return 'Password must include at least one letter and one number.'
  }
  return ''
}

export function generateSessionToken() {
  return crypto.randomBytes(32).toString('hex')
}

export function hashSessionToken(token) {
  return crypto.createHash('sha256').update(String(token)).digest('hex')
}
