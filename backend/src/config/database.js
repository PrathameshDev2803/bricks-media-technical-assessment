import pg from 'pg'

const { Pool } = pg

let pool = null

export function getPool() {
  if (pool) return pool

  const connectionString = process.env.DATABASE_URL
  if (!connectionString) {
    throw new Error('DATABASE_URL environment variable is not configured.')
  }

  const isProduction = process.env.NODE_ENV === 'production'
  const requiresSsl =
    isProduction && !/localhost|127\.0\.0\.1/i.test(connectionString)

  pool = new Pool({
    connectionString,
    ssl: requiresSsl ? { rejectUnauthorized: true } : false,
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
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
