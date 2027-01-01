import { useEffect, useState } from 'react'
import {
  fetchCatalogueAccess,
  fetchCatalogueAccessById,
} from '../services/adminApi.js'
import { EyeIcon, SearchIcon } from './AdminIcons.jsx'
import { CatalogueDetailModal } from './AdminModals.jsx'
import { formatAdminDate } from './adminFormatters.js'

function AdminCatalogueAccess() {
  const [searchInput, setSearchInput] = useState('')
  const [q, setQ] = useState('')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [page, setPage] = useState(1)

  const [items, setItems] = useState([])
  const [summary, setSummary] = useState({ total: 0, today: 0, thisMonth: 0 })
  const [pagination, setPagination] = useState({
    page: 1,
    total: 0,
    totalPages: 1,
  })
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    let active = true
    const controller = new AbortController()
    fetchCatalogueAccess(
      { q, from: fromDate, to: toDate, page, limit: 10 },
      controller.signal,
    )
      .then((res) => {
        if (!active) return
        setItems(res.data.items || [])
        setSummary(res.data.summary || { total: 0, today: 0, thisMonth: 0 })
        setPagination(res.data.pagination || { page: 1, total: 0, totalPages: 1 })
        setError('')
      })
      .catch((err) => {
        if (!active || err?.name === 'AbortError') return
        setError(err?.message || 'Unable to load catalogue access requests.')
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })
    return () => {
      active = false
      controller.abort()
    }
  }, [q, fromDate, toDate, page])

  function handleSearchSubmit(event) {
    event.preventDefault()
    setPage(1)
    setQ(searchInput.trim())
  }

  function handleClear() {
    setSearchInput('')
    setQ('')
    setFromDate('')
    setToDate('')
    setPage(1)
  }

  async function handleView(id) {
    try {
      const res = await fetchCatalogueAccessById(id)
      setSelected(res.data)
    } catch (err) {
      setError(err?.message || 'Unable to open registration details.')
    }
  }

  return (
    <div className="admin-page">
      <div className="admin-page__header">
        <div>
          <h1 className="admin-page__title">Catalogue Access</h1>
          <p className="admin-page__subtitle">
            Manage visitors who registered to access the Polka Collective
            gifting catalogue.
          </p>
        </div>
      </div>

      {/* 3 Summary Cards */}
      <section className="admin-stats admin-stats--three">
        <article className="admin-stat admin-stat--purple">
          <div className="admin-stat__body">
            <p className="admin-stat__label">Total Access Requests</p>
            <strong className="admin-stat__value">{summary.total}</strong>
          </div>
        </article>
        <article className="admin-stat admin-stat--teal">
          <div className="admin-stat__body">
            <p className="admin-stat__label">Requests Today</p>
            <strong className="admin-stat__value">{summary.today}</strong>
          </div>
        </article>
        <article className="admin-stat admin-stat--gold">
          <div className="admin-stat__body">
            <p className="admin-stat__label">Requests This Month</p>
            <strong className="admin-stat__value">{summary.thisMonth}</strong>
          </div>
        </article>
      </section>

      <section className="admin-card">
        <form className="admin-filters" onSubmit={handleSearchSubmit}>
          <div className="admin-search-wrap">
            <SearchIcon />
            <input
              type="search"
              className="admin-input admin-input--search"
              placeholder="Search name, contact number, email…"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </div>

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

          {(q || fromDate || toDate) && (
            <button
              type="button"
              className="admin-btn admin-btn--ghost"
              onClick={handleClear}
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
          <table className="admin-table">
            <thead>
              <tr>
                <th>Submission ID</th>
                <th>Full Name</th>
                <th>Contact Number</th>
                <th>Email Address</th>
                <th>Registration Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr>
                  <td colSpan={6} className="admin-empty-cell">
                    {isLoading
                      ? 'Loading catalogue access requests…'
                      : 'No catalogue access requests match your filters.'}
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id}>
                    <td className="admin-mono">{item.id.slice(0, 8)}…</td>
                    <td className="admin-td-strong">{item.fullName}</td>
                    <td>{item.phone}</td>
                    <td className="admin-td-muted">{item.email}</td>
                    <td className="admin-td-nowrap">
                      {formatAdminDate(item.createdAt)}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="admin-icon-btn"
                        aria-label={`View registration from ${item.fullName}`}
                        onClick={() => handleView(item.id)}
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

      <CatalogueDetailModal
        record={selected}
        onClose={() => setSelected(null)}
      />
    </div>
  )
}

export default AdminCatalogueAccess
