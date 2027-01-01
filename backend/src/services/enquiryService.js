import { getPool } from '../config/database.js'

const INSERT_ENQUIRY_SQL = `
  INSERT INTO enquiries (
    name,
    company_name,
    email,
    phone,
    occasion,
    quantity_required,
    budget_per_hamper,
    message,
    privacy_consent,
    consented_at,
    status
  )
  VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'New')
  RETURNING id, status, created_at
`

/**
 * Inserts a validated enquiry into PostgreSQL using a single parameterised
 * statement. Returns database-generated id, status ("New"), and created_at.
 */
export async function createEnquiry(enquiry) {
  const pool = getPool()
  const params = [
    enquiry.name,
    enquiry.companyName,
    enquiry.email,
    enquiry.phone,
    enquiry.occasion,
    enquiry.quantityRequired,
    enquiry.budgetPerHamper,
    enquiry.message,
    enquiry.privacyConsent,
    enquiry.consentedAt,
  ]

  const result = await pool.query(INSERT_ENQUIRY_SQL, params)
  return result.rows[0]
}
