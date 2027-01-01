import 'dotenv/config'
import { closePool, getPool } from '../config/database.js'
import { hashPassword, validatePasswordStrength } from '../utils/password.js'
import { isValidEmail } from '../validators/enquiryValidator.js'

/**
 * Safely creates the initial admin account from environment variables only.
 * Never hardcode credentials in source code or commit them to Git.
 *
 * Safe to run multiple times: if an account with ADMIN_EMAIL already exists,
 * its existing password is preserved unless `--reset-password` is explicitly passed.
 *
 * Usage:
 *   ADMIN_EMAIL=admin@example.com ADMIN_INITIAL_PASSWORD=StrongPassword1 npm run seed:admin
 */
async function seedAdmin() {
  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase()
  const password =
    process.env.ADMIN_INITIAL_PASSWORD || process.env.ADMIN_PASSWORD || ''
  const name = (process.env.ADMIN_NAME || 'Admin').trim()
  const resetPassword = process.argv.includes('--reset-password')

  if (!email || !isValidEmail(email)) {
    throw new Error('A valid ADMIN_EMAIL environment variable is required.')
  }
  const strengthError = validatePasswordStrength(password)
  if (strengthError) {
    throw new Error(
      `ADMIN_INITIAL_PASSWORD (or ADMIN_PASSWORD) invalid: ${strengthError}`,
    )
  }

  const passwordHash = hashPassword(password)
  const pool = getPool()

  try {
    if (resetPassword) {
      const client = await pool.connect()
      try {
        await client.query('BEGIN')
        const { rows } = await client.query(
          `INSERT INTO admins (name, email, password_hash)
           VALUES ($1, $2, $3)
           ON CONFLICT (email)
           DO UPDATE SET name = EXCLUDED.name, password_hash = EXCLUDED.password_hash
           RETURNING id, name, email, created_at`,
          [name, email, passwordHash],
        )
        const adminRow = rows[0]
        const revoked = await client.query(
          `UPDATE admin_sessions
           SET revoked_at = NOW()
           WHERE admin_id = $1 AND revoked_at IS NULL`,
          [adminRow.id],
        )
        await client.query(
          `INSERT INTO admin_activity_logs (admin_id, entity_type, action, summary)
           VALUES ($1, 'auth', 'password_reset', $2)`,
          [adminRow.id, `Password reset via CLI for ${adminRow.name}`],
        )
        await client.query('COMMIT')
        console.log(
          `[seed:admin] Admin account created/reset: ${adminRow.email} (revoked ${revoked.rowCount} active session(s))`,
        )
      } catch (err) {
        await client.query('ROLLBACK')
        throw err
      } finally {
        client.release()
      }
      return
    }

    const { rows } = await pool.query(
      `INSERT INTO admins (name, email, password_hash)
       VALUES ($1, $2, $3)
       ON CONFLICT (email) DO NOTHING
       RETURNING id, name, email, created_at`,
      [name, email, passwordHash],
    )

    if (rows.length > 0) {
      console.log('[seed:admin] Initial admin account created:', rows[0].email)
    } else {
      console.log(
        '[seed:admin] Admin account already exists (no changes made). Pass --reset-password to intentionally rotate it.',
      )
    }
  } finally {
    await closePool()
  }
}

seedAdmin().catch((error) => {
  console.error('[seed:admin] Failed:', error.code || error.message)
  process.exit(1)
})
