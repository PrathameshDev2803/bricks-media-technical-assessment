import { getPool } from '../config/database.js'

const INSERT_COLLECTION_REQUEST_SQL = `
  INSERT INTO collection_access_requests (
    submission_type,
    full_name,
    phone,
    email,
    status
  )
  VALUES ('Collection Access Request', $1, $2, $3, 'New')
  RETURNING id, submission_type, status, created_at
`

export async function createCollectionAccessRequest(data) {
  const pool = getPool()
  const params = [data.fullName, data.phone, data.email]
  const result = await pool.query(INSERT_COLLECTION_REQUEST_SQL, params)
  return result.rows[0]
}
