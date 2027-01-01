import { useState } from 'react'
import { adminChangePassword } from '../services/adminApi.js'
import { EyeIcon, EyeOffIcon } from './AdminIcons.jsx'

function AdminChangePassword() {
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [show, setShow] = useState({
    current: false,
    next: false,
    confirm: false,
  })
  const [fieldErrors, setFieldErrors] = useState({})
  const [statusMessage, setStatusMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  function toggle(key) {
    setShow((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  function clearFieldError(field) {
    if (errorMessage) setErrorMessage('')
    if (statusMessage) setStatusMessage('')
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev }
        delete next[field]
        return next
      })
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (isSubmitting) return

    const errs = {}
    if (!currentPassword) {
      errs.currentPassword = 'Please enter your current password.'
    }
    if (newPassword.length < 8) {
      errs.newPassword = 'Password must be at least 8 characters long.'
    } else if (!/[A-Za-z]/.test(newPassword) || !/\d/.test(newPassword)) {
      errs.newPassword = 'Password must include at least one letter and one number.'
    } else if (newPassword === currentPassword) {
      errs.newPassword = 'New password must be different from your current password.'
    }
    if (!confirmPassword || newPassword !== confirmPassword) {
      errs.confirmPassword = 'New passwords do not match.'
    }

    setFieldErrors(errs)
    setStatusMessage('')
    setErrorMessage('')

    if (Object.keys(errs).length > 0) return

    setIsSubmitting(true)
    try {
      const res = await adminChangePassword({
        currentPassword,
        newPassword,
        confirmPassword,
      })
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setStatusMessage(
        res?.message ||
          'Password updated successfully. Other active sessions have been signed out.',
      )
    } catch (err) {
      if (err?.fieldErrors && Object.keys(err.fieldErrors).length > 0) {
        setFieldErrors(err.fieldErrors)
      }
      setErrorMessage(err?.message || 'Unable to update password.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="admin-page">
      <div className="admin-page__header">
        <div>
          <h1 className="admin-page__title">Change Password</h1>
          <p className="admin-page__subtitle">
            Keep your Polka Collective admin account secure.
          </p>
        </div>
      </div>

      <section className="admin-card admin-card--narrow">
        <form className="admin-pw-form" onSubmit={handleSubmit} noValidate>
          <div className="admin-field">
            <label htmlFor="cp-current" className="admin-label">
              Current Password
            </label>
            <div className="admin-password-wrap">
              <input
                id="cp-current"
                type={show.current ? 'text' : 'password'}
                className="admin-input admin-input--pw"
                value={currentPassword}
                onChange={(e) => {
                  setCurrentPassword(e.target.value)
                  clearFieldError('currentPassword')
                }}
                autoComplete="current-password"
                maxLength={128}
                disabled={isSubmitting}
              />
              <button
                type="button"
                className="admin-password-toggle"
                onClick={() => toggle('current')}
                aria-label={show.current ? 'Hide current password' : 'Show current password'}
              >
                {show.current ? <EyeOffIcon /> : <EyeIcon />}
              </button>
            </div>
            {fieldErrors.currentPassword && (
              <p className="admin-error-text" role="alert">
                {fieldErrors.currentPassword}
              </p>
            )}
          </div>

          <div className="admin-field">
            <label htmlFor="cp-new" className="admin-label">
              New Password
            </label>
            <div className="admin-password-wrap">
              <input
                id="cp-new"
                type={show.next ? 'text' : 'password'}
                className="admin-input admin-input--pw"
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value)
                  clearFieldError('newPassword')
                }}
                autoComplete="new-password"
                maxLength={128}
                disabled={isSubmitting}
              />
              <button
                type="button"
                className="admin-password-toggle"
                onClick={() => toggle('next')}
                aria-label={show.next ? 'Hide new password' : 'Show new password'}
              >
                {show.next ? <EyeOffIcon /> : <EyeIcon />}
              </button>
            </div>
            <p className="admin-helper-text">
              Minimum 8 characters, including at least one letter and one number.
            </p>
            {fieldErrors.newPassword && (
              <p className="admin-error-text" role="alert">
                {fieldErrors.newPassword}
              </p>
            )}
          </div>

          <div className="admin-field">
            <label htmlFor="cp-confirm" className="admin-label">
              Confirm New Password
            </label>
            <div className="admin-password-wrap">
              <input
                id="cp-confirm"
                type={show.confirm ? 'text' : 'password'}
                className="admin-input admin-input--pw"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value)
                  clearFieldError('confirmPassword')
                }}
                autoComplete="new-password"
                maxLength={128}
                disabled={isSubmitting}
              />
              <button
                type="button"
                className="admin-password-toggle"
                onClick={() => toggle('confirm')}
                aria-label={show.confirm ? 'Hide confirm password' : 'Show confirm password'}
              >
                {show.confirm ? <EyeOffIcon /> : <EyeIcon />}
              </button>
            </div>
            {fieldErrors.confirmPassword && (
              <p className="admin-error-text" role="alert">
                {fieldErrors.confirmPassword}
              </p>
            )}
          </div>

          {statusMessage && (
            <p className="admin-alert admin-alert--success" role="status">
              {statusMessage}
            </p>
          )}
          {errorMessage && (
            <p className="admin-alert admin-alert--error" role="alert">
              {errorMessage}
            </p>
          )}

          <button
            type="submit"
            className="admin-btn admin-btn--primary"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Updating Password…' : 'Update Password'}
          </button>
        </form>
      </section>
    </div>
  )
}

export default AdminChangePassword
