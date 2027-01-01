import 'dotenv/config'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { closePool, getPool } from '../config/database.js'

const __dirname = dirname(fileURLToPath(import.meta.url))
const MIGRATION_PATH = join(
  __dirname,
  '../../migrations/create_admin_tables.sql',
)

async function runMigration() {
  const sql = await readFile(MIGRATION_PATH, 'utf8')
  const pool = getPool()

  try {
    await pool.query(sql)
    console.log('[migrate] Admin tables migration applied successfully.')
  } finally {
    await closePool()
  }
}

runMigration().catch((error) => {
  console.error('[migrate] Admin migration failed:', error.code || error.message)
  process.exit(1)
})
