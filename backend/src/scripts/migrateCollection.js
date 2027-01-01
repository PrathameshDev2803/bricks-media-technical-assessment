import 'dotenv/config'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { closePool, getPool } from '../config/database.js'

const __dirname = dirname(fileURLToPath(import.meta.url))
const MIGRATION_PATH = join(
  __dirname,
  '../../migrations/create_collection_access_requests_table.sql',
)

async function runMigration() {
  const sql = await readFile(MIGRATION_PATH, 'utf8')
  const pool = getPool()
  const client = await pool.connect()

  try {
    await client.query('BEGIN')
    await client.query(sql)
    await client.query('COMMIT')
    console.log(
      '[migrate] collection_access_requests table migration applied successfully.',
    )
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
    await closePool()
  }
}

runMigration().catch((error) => {
  console.error('[migrate] Migration failed:', error.code || error.name)
  process.exit(1)
})
