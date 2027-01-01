import { useRef, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import polkaLogo from '../assets/polka-logo-color.webp'
import heroHamperImg from '../assets/hero-hamper.jpg'
import { isValidEmail } from '../utils/enquiryValidation.js'
import { useAdminAuth } from './adminAuthStore.js'
import {
  EyeIcon,
  EyeOffIcon,
  GiftNavIcon,
  LockNavIcon,
  MailNavIcon,
} from './AdminIcons.jsx'
import './Admin.css'

function LoginCornerSprig() {
  return (
    <svg
      className="admin-login__sprig"
      viewBox="0 0 180 140"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M172 134C136 96 98 62 52 34"
        stroke="var(--gold)"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <path
        d="M126 88c22-4 38-18 46-38-22 6-38 20-46 38Z"
        stroke="var(--gold)"
        strokeWidth="1.15"
        strokeLinejoin="round"
      />
      <path
        d="M92 62c18-10 30-26 32-46-20 10-30 26-32 46Z"
        stroke="var(--gold)"
        strokeWidth="1.15"
        strokeLinejoin="round"
      />
      <path
        d="M118 92c-22 6-38 20-48 40 22-6 38-20 48-40Z"
        stroke="var(--gold)"
        strokeWidth="1.15"
        strokeLinejoin="round"
      />
      <path
        d="M84 64c-20 4-36 16-44 34 20-4 36-16 44-34Z"
        stroke="var(--gold)"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function AdminLogin() {
  const { isAuthenticated, isChecking, login } = useAdminAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [fieldErrors, setFieldErrors] = useState({})
  const [authError, setAuthError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const inFlightRef = useRef(false)

  if (isChecking) {
    return (
      <div className="admin-loading-screen" role="status">
        <span className="admin-spinner" aria-hidden="true" />
        <span>Checking session…</span>
      </div>
    )
  }

  if (isAuthenticated) {
    return <Navigate to="/admin/dashboard" replace />
  }

  function validate(nextEmail, nextPassword) {
    const errs = {}
    const trimmed = nextEmail.trim()
    if (!trimmed) {
      errs.email = 'Please enter your email address.'
    } else if (!isValidEmail(trimmed)) {
      errs.email = 'Please enter a valid email address.'
    }
    if (!nextPassword) {
      errs.password = 'Please enter your password.'
    }
    return errs
  }

  function handleEmailChange(event) {
    const value = event.target.value
    setEmail(value)
    if (authError) setAuthError('')
    if (fieldErrors.email) {
      setFieldErrors((prev) => {
        const next = { ...prev }
        const trimmed = value.trim()
        if (trimmed && isValidEmail(trimmed)) delete next.email
        return next
      })
    }
  }

  function handlePasswordChange(event) {
    const value = event.target.value
    setPassword(value)
    if (authError) setAuthError('')
    if (fieldErrors.password && value) {
      setFieldErrors((prev) => {
        const next = { ...prev }
        delete next.password
        return next
      })
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (inFlightRef.current || isSubmitting) return

    const errs = validate(email, password)
    setFieldErrors(errs)
    setAuthError('')

    if (errs.email) {
      document.getElementById('admin-email')?.focus()
      return
    }
    if (errs.password) {
      document.getElementById('admin-password')?.focus()
      return
    }

    inFlightRef.current = true
    setIsSubmitting(true)

    try {
      await login({ email: email.trim(), password })
      navigate('/admin/dashboard', { replace: true })
    } catch (err) {
      setAuthError(
        err?.message || 'Unable to sign in right now. Please try again.',
      )
    } finally {
      inFlightRef.current = false
      setIsSubmitting(false)
    }
  }

  return (
    <main className="admin-login">
      {/* Left section — Full-height editorial gifting visual + curved gold divider */}
      <section className="admin-login__media" aria-hidden="true">
        <img
          src={heroHamperImg}
          alt=""
          className="admin-login__media-img"
        />
        <svg
          className="admin-login__arc admin-login__arc--desktop"
          viewBox="0 0 140 900"
          preserveAspectRatio="none"
          fill="none"
          focusable="false"
        >
          <path
            d="M140 0 H22 C118 250 118 650 22 900 H140 Z"
            fill="#FAF3EA"
          />
          <path
            d="M22 0 C118 250 118 650 22 900"
            stroke="#C9A227"
            strokeWidth="2.2"
          />
        </svg>
        <svg
          className="admin-login__arc admin-login__arc--mobile"
          viewBox="0 0 600 64"
          preserveAspectRatio="none"
          fill="none"
          focusable="false"
        >
          <path d="M0 64 V20 Q300 66 600 20 V64 Z" fill="#FAF3EA" />
          <path
            d="M0 20 Q300 66 600 20"
            stroke="#C9A227"
            strokeWidth="2.2"
          />
        </svg>
      </section>

      {/* Right section — Warm cream distraction-free login form */}
      <section
        className="admin-login__panel"
        aria-labelledby="admin-login-title"
      >
        <LoginCornerSprig />

        <div className="admin-login__content">
          <img
            src={polkaLogo}
            alt="Polka Collective"
            width="240"
            height="78"
            className="admin-login__logo"
          />

          <h1 id="admin-login-title" className="admin-login__title">
            Welcome Back
          </h1>

          <div className="admin-login__divider" aria-hidden="true">
            <span className="admin-login__divider-line" />
            <span className="admin-login__divider-icon">
              <GiftNavIcon />
            </span>
            <span className="admin-login__divider-line" />
          </div>

          <p className="admin-login__subtitle">
            Sign in to manage your Polka Collective enquiries and catalogue
            requests.
          </p>

          <form
            className="admin-login__form"
            onSubmit={handleSubmit}
            noValidate
            aria-busy={isSubmitting}
          >
            <div className="admin-field">
              <label htmlFor="admin-email" className="admin-label">
                Email Address{' '}
                <span className="admin-required" aria-hidden="true">
                  *
                </span>
              </label>
              <div className="admin-input-icon-wrap">
                <span className="admin-input-icon" aria-hidden="true">
                  <MailNavIcon />
                </span>
                <input
                  id="admin-email"
                  type="email"
                  className={`admin-input admin-input--icon${
                    fieldErrors.email ? ' admin-input--error' : ''
                  }`}
                  value={email}
                  onChange={handleEmailChange}
                  autoComplete="username"
                  placeholder="Enter your email address"
                  disabled={isSubmitting}
                  required
                  aria-invalid={Boolean(fieldErrors.email) || undefined}
                  aria-describedby={
                    fieldErrors.email ? 'admin-email-error' : undefined
                  }
                />
              </div>
              {fieldErrors.email && (
                <p
                  id="admin-email-error"
                  className="admin-error-text"
                  role="alert"
                >
                  {fieldErrors.email}
                </p>
              )}
            </div>

            <div className="admin-field">
              <label htmlFor="admin-password" className="admin-label">
                Password{' '}
                <span className="admin-required" aria-hidden="true">
                  *
                </span>
              </label>
              <div className="admin-input-icon-wrap admin-password-wrap">
                <span className="admin-input-icon" aria-hidden="true">
                  <LockNavIcon />
                </span>
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  className={`admin-input admin-input--icon admin-input--pw${
                    fieldErrors.password ? ' admin-input--error' : ''
                  }`}
                  value={password}
                  onChange={handlePasswordChange}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  maxLength={128}
                  disabled={isSubmitting}
                  required
                  aria-invalid={Boolean(fieldErrors.password) || undefined}
                  aria-describedby={
                    fieldErrors.password ? 'admin-password-error' : undefined
                  }
                />
                <button
                  type="button"
                  className="admin-password-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                </button>
              </div>
              {fieldErrors.password && (
                <p
                  id="admin-password-error"
                  className="admin-error-text"
                  role="alert"
                >
                  {fieldErrors.password}
                </p>
              )}
            </div>

            {authError && (
              <p className="admin-alert admin-alert--error" role="alert">
                {authError}
              </p>
            )}

            <button
              type="submit"
              className="admin-btn admin-btn--primary admin-login__submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <span className="admin-login__spinner" aria-hidden="true" />
                  <span>Signing in…</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <span className="admin-login__arrow" aria-hidden="true">
                    →
                  </span>
                </>
              )}
            </button>
          </form>

          <Link to="/" className="admin-login__back">
            ← Back to website
          </Link>
        </div>
      </section>
    </main>
  )
}

export default AdminLogin
