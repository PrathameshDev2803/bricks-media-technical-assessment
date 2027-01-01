import pg from 'pg'

const { Pool } = pg

let pool = null

export function getPool() {
  if (pool) return pool

  const connectionString = process.env.DATABASE_URL
  if (!connectionString) {
    throw new Error('DATABASE_URL environment variable is not configured.')
  }

  const isLocalhost = /localhost|127\.0\.0\.1/i.test(connectionString)
  const requiresSsl = !isLocalhost
  const sslConfig = requiresSsl
    ? {
        rejectUnauthorized:
          process.env.DATABASE_SSL_REJECT_UNAUTHORIZED === 'true',
      }
    : false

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
