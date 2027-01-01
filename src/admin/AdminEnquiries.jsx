import { useCallback, useEffect, useState } from 'react'
import {
  fetchEnquiries,
  fetchEnquiryById,
  patchEnquiryStatus,
} from '../services/adminApi.js'
import { useAdminAuth } from './adminAuthStore.js'
import { EyeIcon, SearchIcon } from './AdminIcons.jsx'
import { EnquiryDetailModal } from './AdminModals.jsx'
import { formatAdminDate } from './adminFormatters.js'

function AdminEnquiries() {
  const { refreshSidebarCounts } = useAdminAuth()
  const [searchInput, setSearchInput] = useState('')
  const [q, setQ] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [page, setPage] = useState(1)

  const [items, setItems] = useState([])
  const [summary, setSummary] = useState({
    total: 0,
    new: 0,
    contacted: 0,
    resolved: 0,
  })
  const [pagination, setPagination] = useState({
    page: 1,
    total: 0,
    totalPages: 1,
  })
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  const [selected, setSelected] = useState(null)
  const [isUpdating, setIsUpdating] = useState(false)
  const [statusError, setStatusError] = useState('')

  const loadData = useCallback(async () => {
    setIsLoading(true)
    setError('')
    try {
      const res = await fetchEnquiries({
        q,
        status: statusFilter,
        from: fromDate,
        to: toDate,
        page,
        limit: 10,
      })
      setItems(res.data.items || [])
      setSummary(res.data.summary || { total: 0, new: 0, contacted: 0, resolved: 0 })
      setPagination(res.data.pagination || { page: 1, total: 0, totalPages: 1 })
    } catch (err) {
      setError(err?.message || 'Unable to load enquiries.')
    } finally {
      setIsLoading(false)
    }
  }, [q, statusFilter, fromDate, toDate, page])

  useEffect(() => {
    let active = true
    const controller = new AbortController()
    fetchEnquiries(
      { q, status: statusFilter, from: fromDate, to: toDate, page, limit: 10 },
      controller.signal,
    )
      .then((res) => {
        if (!active) return
        setItems(res.data.items || [])
        setSummary(res.data.summary || { total: 0, new: 0, contacted: 0, resolved: 0 })
        setPagination(res.data.pagination || { page: 1, total: 0, totalPages: 1 })
        setError('')
      })
      .catch((err) => {
        if (!active || err?.name === 'AbortError') return
        setError(err?.message || 'Unable to load enquiries.')
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })
    return () => {
      active = false
      controller.abort()
    }
  }, [q, statusFilter, fromDate, toDate, page])

  function handleSearchSubmit(event) {
    event.preventDefault()
    setPage(1)
    setQ(searchInput.trim())
  }

  function handleClearFilters() {
    setSearchInput('')
    setQ('')
    setStatusFilter('all')
    setFromDate('')
    setToDate('')
    setPage(1)
  }

  async function handleOpenDetail(id) {
    setStatusError('')
    try {
      const res = await fetchEnquiryById(id)
      setSelected(res.data)
    } catch (err) {
      setError(err?.message || 'Unable to load enquiry details.')
    }
  }

  async function handleStatusSave(id, nextStatus) {
    setIsUpdating(true)
    setStatusError('')
    try {
      const res = await patchEnquiryStatus(id, nextStatus)
      setSelected(res.data)
      await Promise.all([loadData(), refreshSidebarCounts()])
    } catch (err) {
      setStatusError(err?.message || 'Failed to update enquiry status.')
    } finally {
      setIsUpdating(false)
    }
  }

  return (
    <div className="admin-page">
      <div className="admin-page__header">
        <div>
          <h1 className="admin-page__title">Enquiries</h1>
          <p className="admin-page__subtitle">
            Manage and track incoming business enquiries.
          </p>
        </div>
      </div>

      {/* 4 Summary Cards */}
      <section className="admin-stats">
        <article className="admin-stat admin-stat--teal">
          <div className="admin-stat__body">
            <p className="admin-stat__label">Total Enquiries</p>
            <strong className="admin-stat__value">{summary.total}</strong>
          </div>
        </article>
        <article className="admin-stat admin-stat--purple">
          <div className="admin-stat__body">
            <p className="admin-stat__label">New</p>
            <strong className="admin-stat__value">{summary.new}</strong>
          </div>
        </article>
        <article className="admin-stat admin-stat--gold">
          <div className="admin-stat__body">
            <p className="admin-stat__label">Contacted</p>
            <strong className="admin-stat__value">{summary.contacted}</strong>
          </div>
        </article>
        <article className="admin-stat admin-stat--pink">
          <div className="admin-stat__body">
            <p className="admin-stat__label">Resolved</p>
            <strong className="admin-stat__value">{summary.resolved}</strong>
          </div>
        </article>
      </section>

      <section className="admin-card">
        {/* Filters */}
        <form className="admin-filters" onSubmit={handleSearchSubmit}>
          <div className="admin-search-wrap">
            <SearchIcon />
            <input
              type="search"
              className="admin-input admin-input--search"
              placeholder="Search name, company, email, phone…"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </div>

          <select
            className="admin-input admin-filter-select"
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => {
              setPage(1)
              setStatusFilter(e.target.value)
            }}
          >
            <option value="all">All Statuses</option>
            <option value="New">New</option>
            <option value="Contacted">Contacted</option>
            <option value="Resolved">Resolved</option>
          </select>

          <input
            type="date"
            className="admin-input admin-filter-date"
            aria-label="From date"
            value={fromDate}
            onChange={(e) => {
              setPage(1)
              setFromDate(e.target.value)
            }}
          />

          <input
            type="date"
            className="admin-input admin-filter-date"
            aria-label="To date"
            value={toDate}
            onChange={(e) => {
              setPage(1)
              setToDate(e.target.value)
            }}
          />

          <button type="submit" className="admin-btn admin-btn--primary">
            Search
          </button>

          {(q || statusFilter !== 'all' || fromDate || toDate) && (
            <button
              type="button"
              className="admin-btn admin-btn--ghost"
              onClick={handleClearFilters}
            >
              Reset
            </button>
          )}
        </form>

        {error && (
          <p className="admin-alert admin-alert--error" role="alert">
            {error}
          </p>
        )}

        <div className="admin-table-wrap">
          <table className="admin-table admin-table--wide">
            <thead>
              <tr>
                <th>Submission ID</th>
                <th>Name</th>
                <th>Company Name</th>
                <th>Email</th>
                <th>Contact Number</th>
                <th>Occasion</th>
                <th>Quantity</th>
                <th>Budget / Hamper</th>
                <th>Submitted Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr>
                  <td colSpan={11} className="admin-empty-cell">
                    {isLoading
                      ? 'Loading enquiries…'
                      : 'No enquiries match your current filters.'}
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id}>
                    <td className="admin-mono">{item.id.slice(0, 8)}…</td>
                    <td className="admin-td-strong">{item.name}</td>
                    <td>{item.companyName}</td>
                    <td className="admin-td-muted">{item.email}</td>
                    <td>{item.phone}</td>
                    <td>{item.occasion}</td>
                    <td>{item.quantityRequired}</td>
                    <td>₹{Number(item.budgetPerHamper).toLocaleString('en-IN')}</td>
                    <td className="admin-td-nowrap">
                      {formatAdminDate(item.createdAt)}
                    </td>
                    <td>
                      <span
                        className={`admin-badge admin-badge--${item.status.toLowerCase()}`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="admin-icon-btn"
                        aria-label={`View enquiry from ${item.name}`}
                        onClick={() => handleOpenDetail(item.id)}
                      >
                        <EyeIcon />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="admin-pagination">
          <span className="admin-pagination__info">
            Page {pagination.page} of {pagination.totalPages} ({pagination.total}{' '}
            {pagination.total === 1 ? 'record' : 'records'})
          </span>
          <div className="admin-pagination__controls">
            <button
              type="button"
              className="admin-btn admin-btn--ghost"
              disabled={pagination.page <= 1 || isLoading}
              onClick={() => setPage((p) => Math.max(p - 1, 1))}
            >
              Previous
            </button>
            <button
              type="button"
              className="admin-btn admin-btn--ghost"
              disabled={pagination.page >= pagination.totalPages || isLoading}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </button>
          </div>
        </div>
      </section>

      <EnquiryDetailModal
        key={selected ? `${selected.id}-${selected.status}` : 'closed'}
        enquiry={selected}
        isUpdating={isUpdating}
        statusError={statusError}
        onClose={() => setSelected(null)}
        onStatusChange={handleStatusSave}
      />
    </div>
  )
}

export default AdminEnquiries
