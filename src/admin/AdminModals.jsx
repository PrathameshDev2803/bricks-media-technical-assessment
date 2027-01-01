import { useEffect, useState } from 'react'
import { CloseIcon } from './AdminIcons.jsx'
import { formatAdminDate } from './adminFormatters.js'

function safeMailtoHref(email) {
  if (typeof email !== 'string') return '#'
  const trimmed = email.trim()
  const atIndex = trimmed.lastIndexOf('@')
  if (atIndex <= 0 || atIndex === trimmed.length - 1) return '#'
  const local = trimmed.slice(0, atIndex)
  const domain = trimmed.slice(atIndex + 1)
  return `mailto:${encodeURIComponent(local)}@${encodeURIComponent(domain)}`
}

export function EnquiryDetailModal({
  enquiry,
  isUpdating,
  statusError,
  onClose,
  onStatusChange,
}) {
  const [selectedStatus, setSelectedStatus] = useState(enquiry?.status || 'New')

  useEffect(() => {
    if (!enquiry) return undefined
    function handleKey(event) {
      if (event.key === 'Escape') onClose()
    }
    const prev = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKey)
    return () => {
      document.documentElement.style.overflow = prev
      window.removeEventListener('keydown', handleKey)
    }
  }, [enquiry, onClose])

  if (!enquiry) return null

  return (
    <div
      className="admin-modal__backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        className="admin-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="enquiry-detail-title"
      >
        <div className="admin-modal__header">
          <div>
            <p className="admin-modal__eyebrow">BUSINESS ENQUIRY</p>
            <h2 id="enquiry-detail-title" className="admin-modal__title">
              {enquiry.name}
            </h2>
          </div>
          <button
            type="button"
            className="admin-modal__close"
            onClick={onClose}
            aria-label="Close enquiry details"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="admin-modal__body">
          <dl className="admin-detail-grid">
            <div>
              <dt>Submission ID</dt>
              <dd className="admin-mono">{enquiry.id}</dd>
            </div>
            <div>
              <dt>Submitted On</dt>
              <dd>{formatAdminDate(enquiry.createdAt)}</dd>
            </div>
            <div>
              <dt>Company Name</dt>
              <dd>{enquiry.companyName}</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>
                <a href={safeMailtoHref(enquiry.email)} className="admin-link">
                  {enquiry.email}
                </a>
              </dd>
            </div>
            <div>
              <dt>Phone Number</dt>
              <dd>
                <a href={`tel:${enquiry.phone}`} className="admin-link">
                  {enquiry.phone}
                </a>
              </dd>
            </div>
            <div>
              <dt>Occasion</dt>
              <dd>{enquiry.occasion}</dd>
            </div>
            <div>
              <dt>Quantity</dt>
              <dd>{enquiry.quantityRequired}</dd>
            </div>
            <div>
              <dt>Budget Per Hamper</dt>
              <dd>₹{Number(enquiry.budgetPerHamper).toLocaleString('en-IN')}</dd>
            </div>
            <div>
              <dt>Privacy Consent</dt>
              <dd>
                {enquiry.privacyConsent ? 'Confirmed' : 'Not confirmed'}
                {enquiry.consentedAt && (
                  <span className="admin-muted">
                    {' '}
                    ({formatAdminDate(enquiry.consentedAt)})
                  </span>
                )}
              </dd>
            </div>
            <div>
              <dt>Current Status</dt>
              <dd>
                <span className={`admin-badge admin-badge--${enquiry.status.toLowerCase()}`}>
                  {enquiry.status}
                </span>
              </dd>
            </div>
          </dl>

          <div className="admin-detail-message">
            <h3>Additional Message</h3>
            <p>{enquiry.message || 'No additional message provided.'}</p>
          </div>

          {onStatusChange && (
            <div className="admin-status-box">
              <label htmlFor="admin-status-select" className="admin-label">
                Update Enquiry Status
              </label>
              <div className="admin-status-box__controls">
                <select
                  id="admin-status-select"
                  className="admin-input"
                  value={selectedStatus}
                  disabled={isUpdating}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                >
                  <option value="New">New</option>
                  <option value="Contacted">Contacted</option>
                  <option value="Resolved">Resolved</option>
                </select>
                <button
                  type="button"
                  className="admin-btn admin-btn--primary"
                  disabled={isUpdating || selectedStatus === enquiry.status}
                  onClick={() => onStatusChange(enquiry.id, selectedStatus)}
                >
                  {isUpdating ? 'Updating…' : 'Save Status'}
                </button>
              </div>
              {statusError && (
                <p className="admin-error-text" role="alert">
                  {statusError}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export function CatalogueDetailModal({ record, onClose }) {
  useEffect(() => {
    if (!record) return undefined
    function handleKey(event) {
      if (event.key === 'Escape') onClose()
    }
    const prev = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKey)
    return () => {
      document.documentElement.style.overflow = prev
      window.removeEventListener('keydown', handleKey)
    }
  }, [record, onClose])

  if (!record) return null

  return (
    <div
      className="admin-modal__backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        className="admin-modal admin-modal--compact"
        role="dialog"
        aria-modal="true"
        aria-labelledby="catalogue-detail-title"
      >
        <div className="admin-modal__header">
          <div>
            <p className="admin-modal__eyebrow">CATALOGUE ACCESS REQUEST</p>
            <h2 id="catalogue-detail-title" className="admin-modal__title">
              {record.fullName}
            </h2>
          </div>
          <button
            type="button"
            className="admin-modal__close"
            onClick={onClose}
            aria-label="Close catalogue request details"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="admin-modal__body">
          <dl className="admin-detail-grid">
            <div>
              <dt>Submission ID</dt>
              <dd className="admin-mono">{record.id}</dd>
            </div>
            <div>
              <dt>Registration Date</dt>
              <dd>{formatAdminDate(record.createdAt)}</dd>
            </div>
            <div>
              <dt>Full Name</dt>
              <dd>{record.fullName}</dd>
            </div>
            <div>
              <dt>Contact Number</dt>
              <dd>
                <a href={`tel:${record.phone}`} className="admin-link">
                  {record.phone}
                </a>
              </dd>
            </div>
            <div className="admin-detail-span">
              <dt>Email Address</dt>
              <dd>
                <a href={safeMailtoHref(record.email)} className="admin-link">
                  {record.email}
                </a>
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  )
}
