import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  fetchCatalogueAccessById,
  fetchDashboardStats,
  fetchEnquiryById,
  fetchRecentActivity,
  fetchRecentSubmissions,
  fetchSubmissionsOverTime,
  patchEnquiryStatus,
} from '../services/adminApi.js'
import { useAdminAuth } from './adminAuthStore.js'
import { StatusDonutChart, SubmissionsChart } from './AdminCharts.jsx'
import {
  BarsIcon,
  CalendarIcon,
  ClockIcon,
  EyeIcon,
  GiftNavIcon,
  MailNavIcon,
  UsersIcon,
} from './AdminIcons.jsx'
import { CatalogueDetailModal, EnquiryDetailModal } from './AdminModals.jsx'
import { formatAdminDate } from './adminFormatters.js'

function AdminDashboard() {
  const { refreshSidebarCounts } = useAdminAuth()
  const [range, setRange] = useState('30d')
  const [subFilter, setSubFilter] = useState('all')
  const [stats, setStats] = useState(null)
  const [series, setSeries] = useState([])
  const [recent, setRecent] = useState([])
  const [activity, setActivity] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  const [activeEnquiry, setActiveEnquiry] = useState(null)
  const [activeCatalogue, setActiveCatalogue] = useState(null)
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false)
  const [statusError, setStatusError] = useState('')

  const loadDashboard = useCallback(async (selectedRange, selectedFilter) => {
    setIsLoading(true)
    setError('')
    try {
      const [statsRes, chartRes, recentRes, actRes] = await Promise.all([
        fetchDashboardStats(selectedRange),
        fetchSubmissionsOverTime(selectedRange),
        fetchRecentSubmissions({ type: selectedFilter, limit: 8 }),
        fetchRecentActivity(6),
      ])
      setStats(statsRes.data)
      setSeries(chartRes.data?.series || [])
      setRecent(recentRes.data?.items || [])
      setActivity(actRes.data?.items || [])
    } catch (err) {
      setError(err?.message || 'Unable to load dashboard data.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    const controller = new AbortController()
    Promise.all([
      fetchDashboardStats(range, controller.signal),
      fetchSubmissionsOverTime(range, controller.signal),
      fetchRecentSubmissions({ type: subFilter, limit: 8 }, controller.signal),
      fetchRecentActivity(6, controller.signal),
    ])
      .then(([statsRes, chartRes, recentRes, actRes]) => {
        if (!active) return
        setStats(statsRes.data)
        setSeries(chartRes.data?.series || [])
        setRecent(recentRes.data?.items || [])
        setActivity(actRes.data?.items || [])
        setError('')
      })
      .catch((err) => {
        if (!active || err?.name === 'AbortError') return
        setError(err?.message || 'Unable to load dashboard data.')
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })
    return () => {
      active = false
      controller.abort()
    }
  }, [range, subFilter])

  async function handleViewItem(item) {
    setStatusError('')
    try {
      if (item.type === 'Enquiry') {
        const res = await fetchEnquiryById(item.id)
        setActiveEnquiry(res.data)
      } else {
        const res = await fetchCatalogueAccessById(item.id)
        setActiveCatalogue(res.data)
      }
    } catch (err) {
      setError(err?.message || 'Unable to open submission details.')
    }
  }

  async function handleStatusSave(id, nextStatus) {
    setIsUpdatingStatus(true)
    setStatusError('')
    try {
      const res = await patchEnquiryStatus(id, nextStatus)
      setActiveEnquiry(res.data)
      await Promise.all([loadDashboard(range, subFilter), refreshSidebarCounts()])
    } catch (err) {
      setStatusError(err?.message || 'Could not update status.')
    } finally {
      setIsUpdatingStatus(false)
    }
  }

  return (
    <div className="admin-page">
      <div className="admin-page__header">
        <div>
          <h1 className="admin-page__title">Dashboard</h1>
          <p className="admin-page__subtitle">
            Overview of enquiries and catalogue access requests
          </p>
        </div>

        <label className="admin-range">
          <span className="admin-range__icon" aria-hidden="true">
            <CalendarIcon />
          </span>
          <span className="sr-only">Date range</span>
          <select
            className="admin-range__select"
            value={range}
            onChange={(e) => setRange(e.target.value)}
          >
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="90d">Last 90 Days</option>
            <option value="all">All Time</option>
          </select>
        </label>
      </div>

      {error && (
        <div className="admin-alert admin-alert--error" role="alert">
          {error}
        </div>
      )}

      {/* 4 Summary Stat Cards */}
      <section className="admin-stats" aria-label="Submission summary">
        <article className="admin-stat admin-stat--pink">
          <span className="admin-stat__icon">
            <MailNavIcon />
          </span>
          <div className="admin-stat__body">
            <p className="admin-stat__label">Total Enquiries</p>
            <strong className="admin-stat__value">
              {stats ? stats.totalEnquiries : '—'}
            </strong>
          </div>
        </article>

        <article className="admin-stat admin-stat--purple">
          <span className="admin-stat__icon">
            <GiftNavIcon />
          </span>
          <div className="admin-stat__body">
            <p className="admin-stat__label">Catalogue Access Requests</p>
            <strong className="admin-stat__value">
              {stats ? stats.catalogueAccessRequests : '—'}
            </strong>
          </div>
        </article>

        <article className="admin-stat admin-stat--teal">
          <span className="admin-stat__icon">
            <UsersIcon />
          </span>
          <div className="admin-stat__body">
            <p className="admin-stat__label">Total Submissions</p>
            <strong className="admin-stat__value">
              {stats ? stats.totalSubmissions : '—'}
            </strong>
          </div>
        </article>

        <article className="admin-stat admin-stat--gold">
          <span className="admin-stat__icon">
            <BarsIcon />
          </span>
          <div className="admin-stat__body">
            <p className="admin-stat__label">Resolved Enquiries</p>
            <strong className="admin-stat__value">
              {stats ? stats.resolvedEnquiries : '—'}
            </strong>
          </div>
        </article>
      </section>

      {/* Charts Row */}
      <section className="admin-grid-charts">
        <article className="admin-card">
          <div className="admin-card__head">
            <h2 className="admin-card__title">Submissions Over Time</h2>
            <div className="admin-legend-inline">
              <span>
                <i className="admin-dot admin-dot--teal" /> Enquiries
              </span>
              <span>
                <i className="admin-dot admin-dot--gold" /> Catalogue Access
              </span>
            </div>
          </div>
          {isLoading && !series.length ? (
            <p className="admin-empty">Loading chart…</p>
          ) : (
            <SubmissionsChart series={series} />
          )}
        </article>

        <article className="admin-card">
          <div className="admin-card__head">
            <h2 className="admin-card__title">Enquiry Status</h2>
          </div>
          <StatusDonutChart distribution={stats?.statusDistribution || {}} />
        </article>
      </section>

      {/* Recent Submissions + Recent Activity */}
      <section className="admin-grid-bottom">
        <article className="admin-card">
          <div className="admin-card__head admin-card__head--wrap">
            <h2 className="admin-card__title">Recent Submissions</h2>
            <div className="admin-pills" role="group" aria-label="Filter recent submissions">
              {[
                { key: 'all', label: 'All' },
                { key: 'enquiries', label: 'Enquiries' },
                { key: 'catalogue', label: 'Catalogue Access' },
              ].map((pill) => (
                <button
                  key={pill.key}
                  type="button"
                  className={`admin-pill${
                    subFilter === pill.key ? ' admin-pill--active' : ''
                  }`}
                  onClick={() => setSubFilter(pill.key)}
                >
                  {pill.label}
                </button>
              ))}
            </div>
          </div>

          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Type</th>
                  <th>Name</th>
                  <th>Contact</th>
                  <th>Email</th>
                  <th>Submitted On</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {recent.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="admin-empty-cell">
                      {isLoading
                        ? 'Loading submissions…'
                        : 'No submissions recorded yet.'}
                    </td>
                  </tr>
                ) : (
                  recent.map((item, idx) => (
                    <tr key={`${item.type}-${item.id}`}>
                      <td>{idx + 1}</td>
                      <td>
                        <span
                          className={`admin-type-badge ${
                            item.type === 'Enquiry'
                              ? 'admin-type-badge--enquiry'
                              : 'admin-type-badge--catalogue'
                          }`}
                        >
                          {item.type === 'Enquiry' ? 'Enquiry' : 'Catalogue'}
                        </span>
                      </td>
                      <td className="admin-td-strong">{item.name}</td>
                      <td>{item.contact}</td>
                      <td className="admin-td-muted">{item.email}</td>
                      <td className="admin-td-nowrap">
                        {formatAdminDate(item.submittedOn)}
                      </td>
                      <td>
                        {item.status ? (
                          <span
                            className={`admin-badge admin-badge--${item.status.toLowerCase()}`}
                          >
                            {item.status}
                          </span>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td>
                        <button
                          type="button"
                          className="admin-icon-btn"
                          onClick={() => handleViewItem(item)}
                          aria-label={`View ${item.type} from ${item.name}`}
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

          <div className="admin-card__footer">
            <Link
              to={
                subFilter === 'catalogue'
                  ? '/admin/catalogue-access'
                  : '/admin/enquiries'
              }
              className="admin-view-all"
            >
              View All {subFilter === 'catalogue' ? 'Catalogue Access' : 'Enquiries'} →
            </Link>
          </div>
        </article>

        <article className="admin-card">
          <div className="admin-card__head">
            <h2 className="admin-card__title admin-title-with-icon">
              <ClockIcon />
              <span>Recent Activity</span>
            </h2>
          </div>

          {activity.length === 0 ? (
            <p className="admin-empty">
              {isLoading ? 'Loading activity…' : 'No activity recorded yet.'}
            </p>
          ) : (
            <ul className="admin-timeline">
              {activity.map((event) => (
                <li key={event.id} className="admin-timeline__item">
                  <span className="admin-timeline__dot" aria-hidden="true" />
                  <div className="admin-timeline__body">
                    <p className="admin-timeline__text">{event.summary}</p>
                    <time className="admin-timeline__time">
                      {formatAdminDate(event.createdAt)}
                    </time>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </article>
      </section>

      <EnquiryDetailModal
        key={activeEnquiry ? `${activeEnquiry.id}-${activeEnquiry.status}` : 'closed'}
        enquiry={activeEnquiry}
        isUpdating={isUpdatingStatus}
        statusError={statusError}
        onClose={() => setActiveEnquiry(null)}
        onStatusChange={handleStatusSave}
      />

      <CatalogueDetailModal
        record={activeCatalogue}
        onClose={() => setActiveCatalogue(null)}
      />
    </div>
  )
}

export default AdminDashboard
