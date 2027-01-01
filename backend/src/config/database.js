import pg from 'pg'

const { Pool } = pg

let pool = null

/**
 * Checks strictly whether a PostgreSQL connection URI targets a local loopback host.
 * Never matches "localhost" inside credentials, database name, or query strings.
 */
export function isLocalhostDatabaseUrl(connectionString) {
  if (typeof connectionString !== 'string' || !connectionString.trim()) {
    return false
  }
  try {
    const parsed = new URL(connectionString)
    const host = parsed.hostname.toLowerCase()
    return host === 'localhost' || host === '127.0.0.1' || host === '::1'
  } catch {
    return false
  }
}

/**
 * Resolves TLS configuration for PostgreSQL connections.
 * - Loopback hosts disable SSL.
 * - Remote hosts verify TLS certificates by default (`rejectUnauthorized: true`).
 * - Set `DATABASE_SSL_CA` (PEM string, `\n` escapes allowed) to pin a provider CA cert.
 * - Only explicit `DATABASE_SSL_REJECT_UNAUTHORIZED=false` opts out of verification.
 */
export function resolveDatabaseSslConfig(connectionString, env = process.env) {
  if (isLocalhostDatabaseUrl(connectionString)) {
    return false
  }

  const rawCa = typeof env.DATABASE_SSL_CA === 'string' ? env.DATABASE_SSL_CA.trim() : ''
  const ca = rawCa ? rawCa.replace(/\\n/g, '\n') : undefined
  const explicitOptOut = env.DATABASE_SSL_REJECT_UNAUTHORIZED === 'false'

  const sslConfig = {
    rejectUnauthorized: ca ? true : !explicitOptOut,
  }
  if (ca) {
    sslConfig.ca = ca
  }
  return sslConfig
}

export function getPool() {
  if (pool) return pool

  const connectionString = process.env.DATABASE_URL
  if (!connectionString) {
    throw new Error('DATABASE_URL environment variable is not configured.')
  }

  const sslConfig = resolveDatabaseSslConfig(connectionString, process.env)

  pool = new Pool({
    connectionString,
    ssl: sslConfig,
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000,
  })

  pool.on('error', (error) => {
    console.error('[db] Unexpected idle client error:', error.code || error.name)
  })

  return pool
}

export async function closePool() {
  if (pool) {
    await pool.end()
    pool = null
  }
}
