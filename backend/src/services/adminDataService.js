import { getPool } from '../config/database.js'

const VALID_STATUSES = ['New', 'Contacted', 'Resolved']
const MAX_PAGE = 10000
const RANGE_DAYS = new Map([
  ['7d', 7],
  ['30d', 30],
  ['90d', 90],
  ['all', null],
])

export function resolveRangeStart(rangeKey = '30d') {
  const keyStr = typeof rangeKey === 'string' ? rangeKey : '30d'
  if (!RANGE_DAYS.has(keyStr)) {
    return { key: '30d', days: 30, start: daysAgo(30) }
  }
  const days = RANGE_DAYS.get(keyStr)
  if (days === null) return { key: 'all', days: null, start: null }
  return { key: keyStr, days, start: daysAgo(days) }
}

function daysAgo(days) {
  const d = new Date()
  d.setUTCHours(0, 0, 0, 0)
  d.setUTCDate(d.getUTCDate() - (days - 1))
  return d
}

export function isValidUuid(value) {
  return (
    typeof value === 'string' &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      value.trim(),
    )
  )
}

export function isValidDateParam(value) {
  if (typeof value !== 'string') return false
  const trimmed = value.trim()
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed)
  if (!match) return false
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const dt = new Date(Date.UTC(year, month - 1, day))
  return (
    dt.getUTCFullYear() === year &&
    dt.getUTCMonth() === month - 1 &&
    dt.getUTCDate() === day
  )
}

export function clampPage(raw) {
  const parsed = Number.parseInt(raw, 10)
  if (!Number.isFinite(parsed) || parsed < 1) return 1
  return Math.min(parsed, MAX_PAGE)
}

export function clampLimit(raw, fallback = 10, max = 50) {
  const parsed = Number.parseInt(raw, 10)
  if (!Number.isFinite(parsed)) return fallback
  return Math.min(Math.max(parsed, 1), max)
}

export function escapeLikePattern(value) {
  return String(value).replace(/[\\%_]/g, '\\$&')
}

export async function getDashboardStats(rangeKey = '30d') {
  const pool = getPool()
  const { key, start } = resolveRangeStart(rangeKey)
  const params = start ? [start.toISOString()] : []
  const whereClause = start ? 'WHERE created_at >= $1' : ''

  const [enqTotals, catTotals, allTotals] = await Promise.all([
    pool.query(
      `SELECT
         COUNT(*)::int AS total,
         COUNT(*) FILTER (WHERE status = 'New')::int AS new_count,
         COUNT(*) FILTER (WHERE status = 'Contacted')::int AS contacted_count,
         COUNT(*) FILTER (WHERE status = 'Resolved')::int AS resolved_count
       FROM enquiries ${whereClause}`,
      params,
    ),
    pool.query(
      `SELECT COUNT(*)::int AS total
       FROM collection_access_requests ${whereClause}`,
      params,
    ),
    // Sidebar badge counts always show overall database totals
    pool.query(
      `SELECT
         (SELECT COUNT(*)::int FROM enquiries) AS all_enquiries,
         (SELECT COUNT(*)::int FROM collection_access_requests) AS all_catalogue`,
    ),
  ])

  const enq = enqTotals.rows[0]
  const cat = catTotals.rows[0]
  const overall = allTotals.rows[0]

  return {
    range: key,
    totalEnquiries: enq.total,
    catalogueAccessRequests: cat.total,
    totalSubmissions: enq.total + cat.total,
    resolvedEnquiries: enq.resolved_count,
    statusDistribution: {
      New: enq.new_count,
      Contacted: enq.contacted_count,
      Resolved: enq.resolved_count,
    },
    sidebarCounts: {
      enquiries: overall.all_enquiries,
      catalogueAccess: overall.all_catalogue,
    },
  }
}

export async function getSubmissionsOverTime(rangeKey = '30d') {
  const pool = getPool()
  const { key, days, start } = resolveRangeStart(rangeKey)

  const bucketStart = start || daysAgo(30)
  const effectiveDays = days || 30

  const [enqRows, catRows] = await Promise.all([
    pool.query(
      `SELECT TO_CHAR(DATE_TRUNC('day', created_at AT TIME ZONE 'UTC'), 'YYYY-MM-DD') AS day,
              COUNT(*)::int AS count
       FROM enquiries
       WHERE created_at >= $1
       GROUP BY day
       ORDER BY day ASC`,
      [bucketStart.toISOString()],
    ),
    pool.query(
      `SELECT TO_CHAR(DATE_TRUNC('day', created_at AT TIME ZONE 'UTC'), 'YYYY-MM-DD') AS day,
              COUNT(*)::int AS count
       FROM collection_access_requests
       WHERE created_at >= $1
       GROUP BY day
       ORDER BY day ASC`,
      [bucketStart.toISOString()],
    ),
  ])

  const enqMap = new Map(enqRows.rows.map((r) => [r.day, r.count]))
  const catMap = new Map(catRows.rows.map((r) => [r.day, r.count]))

  const series = []
  for (let i = 0; i < effectiveDays; i += 1) {
    const d = new Date(bucketStart)
    d.setUTCDate(bucketStart.getUTCDate() + i)
    const iso = d.toISOString().slice(0, 10)
    series.push({
      date: iso,
      enquiries: enqMap.get(iso) || 0,
      catalogueAccess: catMap.get(iso) || 0,
    })
  }

  return { range: key, series }
}

export async function getRecentSubmissions({ type = 'all', limit = 10 } = {}) {
  const pool = getPool()
  const safeLimit = Math.min(Math.max(Number.parseInt(limit, 10) || 10, 1), 50)
  const safeType = ['all', 'enquiries', 'catalogue'].includes(type)
    ? type
    : 'all'

  let sql
  if (safeType === 'enquiries') {
    sql = `
      SELECT id, 'Enquiry' AS type, name, phone AS contact, email, status, created_at
      FROM enquiries
      ORDER BY created_at DESC
      LIMIT $1
    `
  } else if (safeType === 'catalogue') {
    sql = `
      SELECT id, 'Catalogue Access' AS type, full_name AS name, phone AS contact, email, NULL::varchar AS status, created_at
      FROM collection_access_requests
      ORDER BY created_at DESC
      LIMIT $1
    `
  } else {
    sql = `
      SELECT * FROM (
        SELECT id, 'Enquiry' AS type, name, phone AS contact, email, status, created_at
        FROM enquiries
        UNION ALL
        SELECT id, 'Catalogue Access' AS type, full_name AS name, phone AS contact, email, NULL::varchar AS status, created_at
        FROM collection_access_requests
      ) combined
      ORDER BY created_at DESC
      LIMIT $1
    `
  }

  const { rows } = await pool.query(sql, [safeLimit])
  return rows.map((row) => ({
    id: row.id,
    type: row.type,
    name: row.name,
    contact: row.contact,
    email: row.email,
    status: row.status,
    submittedOn: row.created_at,
  }))
}

export async function getRecentActivity(limit = 8) {
  const pool = getPool()
  const safeLimit = Math.min(Math.max(Number.parseInt(limit, 10) || 8, 1), 30)

  const { rows } = await pool.query(
    `SELECT * FROM (
       SELECT
         id::text AS id,
         'enquiry' AS entity_type,
         id AS entity_id,
         'created' AS action,
         'New enquiry from ' || name AS summary,
         created_at
       FROM enquiries
       UNION ALL
       SELECT
         id::text AS id,
         'catalogue_access' AS entity_type,
         id AS entity_id,
         'created' AS action,
         'Catalogue access request from ' || full_name AS summary,
         created_at
       FROM collection_access_requests
       UNION ALL
       SELECT
         id::text AS id,
         entity_type,
         entity_id,
         action,
         summary,
         created_at
       FROM admin_activity_logs
     ) events
     ORDER BY created_at DESC
     LIMIT $1`,
    [safeLimit],
  )

  return rows.map((row) => ({
    id: `${row.action}-${row.id}`,
    entityType: row.entity_type,
    entityId: row.entity_id,
    action: row.action,
    summary: row.summary,
    createdAt: row.created_at,
  }))
}

export async function listEnquiries({
  q = '',
  status = 'all',
  from = '',
  to = '',
  page = 1,
  limit = 10,
} = {}) {
  const pool = getPool()
  const safePage = clampPage(page)
  const safeLimit = clampLimit(limit, 10, 50)
  const offset = (safePage - 1) * safeLimit

  const conditions = []
  const params = []

  const trimmedQ = String(q || '').trim().slice(0, 200)
  if (trimmedQ) {
    params.push(`%${escapeLikePattern(trimmedQ)}%`)
    const idx = params.length
    conditions.push(
      `(name ILIKE $${idx} ESCAPE '\\' OR company_name ILIKE $${idx} ESCAPE '\\' OR email ILIKE $${idx} ESCAPE '\\' OR phone ILIKE $${idx} ESCAPE '\\')`,
    )
  }

  if (VALID_STATUSES.includes(status)) {
    params.push(status)
    conditions.push(`status = $${params.length}`)
  }

  if (isValidDateParam(from)) {
    params.push(`${from.trim()}T00:00:00.000Z`)
    conditions.push(`created_at >= $${params.length}`)
  }

  if (isValidDateParam(to)) {
    params.push(`${to.trim()}T23:59:59.999Z`)
    conditions.push(`created_at <= $${params.length}`)
  }

  const whereSql =
    conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''

  const [countRes, rowsRes, summaryRes] = await Promise.all([
    pool.query(`SELECT COUNT(*)::int AS total FROM enquiries ${whereSql}`, params),
    pool.query(
      `SELECT id, name, company_name, email, phone, occasion,
              quantity_required, budget_per_hamper, message,
              privacy_consent, consented_at, status, created_at, updated_at
       FROM enquiries
       ${whereSql}
       ORDER BY created_at DESC
       LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, safeLimit, offset],
    ),
    pool.query(
      `SELECT
         COUNT(*)::int AS total,
         COUNT(*) FILTER (WHERE status = 'New')::int AS new_count,
         COUNT(*) FILTER (WHERE status = 'Contacted')::int AS contacted_count,
         COUNT(*) FILTER (WHERE status = 'Resolved')::int AS resolved_count
       FROM enquiries`,
    ),
  ])

  const total = countRes.rows[0].total
  const summary = summaryRes.rows[0]

  return {
    items: rowsRes.rows.map(formatEnquiry),
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: Math.max(Math.ceil(total / safeLimit), 1),
    },
    summary: {
      total: summary.total,
      new: summary.new_count,
      contacted: summary.contacted_count,
      resolved: summary.resolved_count,
    },
  }
}

export async function getEnquiryById(id) {
  const pool = getPool()
  const { rows } = await pool.query(
    `SELECT id, name, company_name, email, phone, occasion,
            quantity_required, budget_per_hamper, message,
            privacy_consent, consented_at, status, created_at, updated_at
     FROM enquiries
     WHERE id = $1
     LIMIT 1`,
    [id],
  )
  return rows[0] ? formatEnquiry(rows[0]) : null
}

export async function updateEnquiryStatus(id, nextStatus, adminId = null) {
  if (!VALID_STATUSES.includes(nextStatus)) {
    throw new Error('Invalid enquiry status.')
  }
  const pool = getPool()
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const existing = await client.query(
      `SELECT id, name, status FROM enquiries WHERE id = $1 FOR UPDATE`,
      [id],
    )
    if (!existing.rows[0]) {
      await client.query('ROLLBACK')
      return null
    }

    const previousStatus = existing.rows[0].status
    const { rows } = await client.query(
      `UPDATE enquiries
       SET status = $1
       WHERE id = $2
       RETURNING id, name, company_name, email, phone, occasion,
                 quantity_required, budget_per_hamper, message,
                 privacy_consent, consented_at, status, created_at, updated_at`,
      [nextStatus, id],
    )

    if (previousStatus !== nextStatus) {
      const verb =
        nextStatus === 'Resolved'
          ? `Enquiry resolved for ${rows[0].name}`
          : `Enquiry for ${rows[0].name} marked as ${nextStatus}`
      await client.query(
        `INSERT INTO admin_activity_logs (admin_id, entity_type, entity_id, action, summary)
         VALUES ($1, 'enquiry', $2, 'status_changed', $3)`,
        [adminId, rows[0].id, verb],
      )
    }

    await client.query('COMMIT')
    return {
      enquiry: formatEnquiry(rows[0]),
      previousStatus,
    }
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}

export async function listCatalogueAccess({
  q = '',
  from = '',
  to = '',
  page = 1,
  limit = 10,
} = {}) {
  const pool = getPool()
  const safePage = clampPage(page)
  const safeLimit = clampLimit(limit, 10, 50)
  const offset = (safePage - 1) * safeLimit

  const conditions = []
  const params = []

  const trimmedQ = String(q || '').trim().slice(0, 200)
  if (trimmedQ) {
    params.push(`%${escapeLikePattern(trimmedQ)}%`)
    const idx = params.length
    conditions.push(
      `(full_name ILIKE $${idx} ESCAPE '\\' OR email ILIKE $${idx} ESCAPE '\\' OR phone ILIKE $${idx} ESCAPE '\\')`,
    )
  }

  if (isValidDateParam(from)) {
    params.push(`${from.trim()}T00:00:00.000Z`)
    conditions.push(`created_at >= $${params.length}`)
  }

  if (isValidDateParam(to)) {
    params.push(`${to.trim()}T23:59:59.999Z`)
    conditions.push(`created_at <= $${params.length}`)
  }

  const whereSql =
    conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''

  const [countRes, rowsRes, summaryRes] = await Promise.all([
    pool.query(
      `SELECT COUNT(*)::int AS total FROM collection_access_requests ${whereSql}`,
      params,
    ),
    pool.query(
      `SELECT id, submission_type, full_name, phone, email, created_at
       FROM collection_access_requests
       ${whereSql}
       ORDER BY created_at DESC
       LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, safeLimit, offset],
    ),
    pool.query(
      `SELECT
         COUNT(*)::int AS total,
         COUNT(*) FILTER (WHERE created_at >= DATE_TRUNC('day', NOW()))::int AS today_count,
         COUNT(*) FILTER (WHERE created_at >= DATE_TRUNC('month', NOW()))::int AS month_count
       FROM collection_access_requests`,
    ),
  ])

  const total = countRes.rows[0].total
  const summary = summaryRes.rows[0]

  return {
    items: rowsRes.rows.map(formatCatalogueRecord),
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: Math.max(Math.ceil(total / safeLimit), 1),
    },
    summary: {
      total: summary.total,
      today: summary.today_count,
      thisMonth: summary.month_count,
    },
  }
}

export async function getCatalogueAccessById(id) {
  const pool = getPool()
  const { rows } = await pool.query(
    `SELECT id, submission_type, full_name, phone, email, created_at
     FROM collection_access_requests
     WHERE id = $1
     LIMIT 1`,
    [id],
  )
  return rows[0] ? formatCatalogueRecord(rows[0]) : null
}

function formatEnquiry(row) {
  return {
    id: row.id,
    name: row.name,
    companyName: row.company_name,
    email: row.email,
    phone: row.phone,
    occasion: row.occasion,
    quantityRequired: row.quantity_required,
    budgetPerHamper: Number(row.budget_per_hamper),
    message: row.message,
    privacyConsent: row.privacy_consent,
    consentedAt: row.consented_at,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

function formatCatalogueRecord(row) {
  return {
    id: row.id,
    submissionType: row.submission_type,
    fullName: row.full_name,
    phone: row.phone,
    email: row.email,
    createdAt: row.created_at,
  }
}
