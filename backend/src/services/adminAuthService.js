import { getPool } from '../config/database.js'
import {
  generateSessionToken,
  hashSessionToken,
} from '../utils/password.js'

const SESSION_DURATION_HOURS = 24

export async function findAdminByEmail(email) {
  const pool = getPool()
  const { rows } = await pool.query(
    `SELECT id, name, email, password_hash, created_at, updated_at
     FROM admins
     WHERE email = $1
     LIMIT 1`,
    [email],
  )
  return rows[0] || null
}

export async function findAdminById(id) {
  const pool = getPool()
  const { rows } = await pool.query(
    `SELECT id, name, email, password_hash, created_at, updated_at
     FROM admins
     WHERE id = $1
     LIMIT 1`,
    [id],
  )
  return rows[0] || null
}

export async function createAdminSession(adminId) {
  const pool = getPool()
  const token = generateSessionToken()
  const tokenHash = hashSessionToken(token)
  const expiresAt = new Date(
    Date.now() + SESSION_DURATION_HOURS * 60 * 60 * 1000,
  ).toISOString()

  await pool.query(
    `INSERT INTO admin_sessions (admin_id, token_hash, expires_at)
     VALUES ($1, $2, $3)`,
    [adminId, tokenHash, expiresAt],
  )

  return { token, expiresAt }
}

export async function findActiveSessionByToken(token) {
  const pool = getPool()
  const tokenHash = hashSessionToken(token)
  const { rows } = await pool.query(
    `SELECT s.id AS session_id, s.admin_id, s.expires_at,
            a.name AS admin_name, a.email AS admin_email
     FROM admin_sessions s
     JOIN admins a ON a.id = s.admin_id
     WHERE s.token_hash = $1
       AND s.revoked_at IS NULL
       AND s.expires_at > NOW()
     LIMIT 1`,
    [tokenHash],
  )
  return rows[0] || null
}

export async function revokeSessionByToken(token) {
  const pool = getPool()
  const tokenHash = hashSessionToken(token)
  await pool.query(
    `UPDATE admin_sessions
     SET revoked_at = NOW()
     WHERE token_hash = $1 AND revoked_at IS NULL`,
    [tokenHash],
  )
}

export async function revokeOtherSessions(adminId, currentToken) {
  const pool = getPool()
  const currentHash = hashSessionToken(currentToken)
  await pool.query(
    `UPDATE admin_sessions
     SET revoked_at = NOW()
     WHERE admin_id = $1
       AND token_hash <> $2
       AND revoked_at IS NULL`,
    [adminId, currentHash],
  )
}

export async function revokeAllSessionsForAdmin(adminId, client = null) {
  const executor = client || getPool()
  await executor.query(
    `UPDATE admin_sessions
     SET revoked_at = NOW()
     WHERE admin_id = $1
       AND revoked_at IS NULL`,
    [adminId],
  )
}

export async function updateAdminPassword(
  adminId,
  newPasswordHash,
  client = null,
) {
  const executor = client || getPool()
  await executor.query(
    `UPDATE admins
     SET password_hash = $1
     WHERE id = $2`,
    [newPasswordHash, adminId],
  )
}

export async function rotateAdminPasswordAndSession({
  adminId,
  adminName,
  newPasswordHash,
}) {
  const pool = getPool()
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    await client.query(
      `UPDATE admins
       SET password_hash = $1
       WHERE id = $2`,
      [newPasswordHash, adminId],
    )
    await client.query(
      `UPDATE admin_sessions
       SET revoked_at = NOW()
       WHERE admin_id = $1
         AND revoked_at IS NULL`,
      [adminId],
    )
    const token = generateSessionToken()
    const tokenHash = hashSessionToken(token)
    const expiresAt = new Date(
      Date.now() + SESSION_DURATION_HOURS * 60 * 60 * 1000,
    ).toISOString()
    await client.query(
      `INSERT INTO admin_sessions (admin_id, token_hash, expires_at)
       VALUES ($1, $2, $3)`,
      [adminId, tokenHash, expiresAt],
    )
    await client.query(
      `INSERT INTO admin_activity_logs (admin_id, entity_type, entity_id, action, summary)
       VALUES ($1, 'auth', NULL, 'password_changed', $2)`,
      [adminId, `Password updated by ${adminName}`],
    )
    await client.query('COMMIT')
    return { token, expiresAt }
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}

export async function logAdminActivity({
  adminId = null,
  entityType,
  entityId = null,
  action,
  summary,
}, client = null) {
  const executor = client || getPool()
  await executor.query(
    `INSERT INTO admin_activity_logs (admin_id, entity_type, entity_id, action, summary)
     VALUES ($1, $2, $3, $4, $5)`,
    [adminId, entityType, entityId, action, summary],
  )
}
