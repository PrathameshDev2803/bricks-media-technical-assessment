import { useCallback, useEffect, useRef, useState } from 'react'
import FormField from './FormField.jsx'
import {
  FIELD_ID_MAP,
  FIELD_ORDER,
  INITIAL_ENQUIRY_VALUES,
  OCCASION_OPTIONS,
  QUANTITY_OPTIONS,
  buildEnquiryPayload,
  validateEnquiryForm,
  validateField,
} from '../../utils/enquiryValidation.js'
import {
  GENERIC_SUBMIT_ERROR,
  submitEnquiry,
} from '../../services/enquiriesApi.js'

const FIELD_LABELS = {
  name: 'Name',
  companyName: 'Company name',
  email: 'Email',
  phone: 'Phone',
  occasion: 'Occasion',
  quantityRequired: 'Quantity required',
  budgetPerHamper: 'Budget per hamper',
  message: 'How can we help?',
  privacyConsent: 'Privacy Policy consent',
}

function CheckSealIcon() {
  return (
    <svg
      className="enquire-success__icon"
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="16" cy="16" r="12.5" />
      <path d="M10.5 16.5l3.7 3.7 7.5-8" />
    </svg>
  )
}

function AlertIcon() {
  return (
    <svg
      className="enquire-banner__icon"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="10" cy="10" r="7.5" />
      <path d="M10 6.5v4" />
      <circle cx="10" cy="13.5" r="0.6" fill="currentColor" stroke="none" />
    </svg>
  )
}

const SUCCESS_AUTO_DISMISS_MS = 5000
const SUCCESS_EXIT_MS = 320

function EnquiryForm() {
  const [values, setValues] = useState(INITIAL_ENQUIRY_VALUES)
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})
  // status: 'idle' | 'validation_error' | 'loading' | 'success' | 'api_error'
  const [status, setStatus] = useState('idle')
  const [apiErrorMessage, setApiErrorMessage] = useState('')
  const [submittedRecord, setSubmittedRecord] = useState(null)
  const [isExiting, setIsExiting] = useState(false)
  const [isHovered, setIsHovered] = useState(false)
  const [isFocusedWithin, setIsFocusedWithin] = useState(false)

  const inFlightRef = useRef(false)
  const abortControllerRef = useRef(null)
  const dismissTimerRef = useRef(null)
  const exitTimerRef = useRef(null)
  const remainingMsRef = useRef(SUCCESS_AUTO_DISMISS_MS)
  const timerStartedAtRef = useRef(0)

  const clearSuccessTimers = useCallback(() => {
    if (dismissTimerRef.current !== null) {
      window.clearTimeout(dismissTimerRef.current)
      dismissTimerRef.current = null
    }
    if (exitTimerRef.current !== null) {
      window.clearTimeout(exitTimerRef.current)
      exitTimerRef.current = null
    }
    timerStartedAtRef.current = 0
  }, [])

  const finishDismiss = useCallback(
    ({ focusName = false } = {}) => {
      clearSuccessTimers()
      remainingMsRef.current = SUCCESS_AUTO_DISMISS_MS
      setIsExiting(false)
      setIsHovered(false)
      setIsFocusedWithin(false)
      setValues(INITIAL_ENQUIRY_VALUES)
      setErrors({})
      setTouched({})
      setApiErrorMessage('')
      setSubmittedRecord(null)
      setStatus('idle')

      if (focusName) {
        window.requestAnimationFrame(() => {
          document.getElementById(FIELD_ID_MAP.name)?.focus({ preventScroll: true })
        })
      }
    },
    [clearSuccessTimers],
  )

  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort()
      }
      clearSuccessTimers()
    }
  }, [clearSuccessTimers])

  // Auto-dismiss confirmation after 5s; pause on hover or keyboard focus inside
  // and resume strictly with the remaining time (Strict Mode safe).
  const isPaused = isHovered || isFocusedWithin

  useEffect(() => {
    if (status !== 'success' || isExiting || isPaused) {
      return undefined
    }

    const delay = Math.max(0, remainingMsRef.current)
    timerStartedAtRef.current = Date.now()

    dismissTimerRef.current = window.setTimeout(() => {
      dismissTimerRef.current = null
      timerStartedAtRef.current = 0
      remainingMsRef.current = 0

      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches

      if (prefersReduced) {
        finishDismiss({ focusName: false })
        return
      }

      setIsExiting(true)
      exitTimerRef.current = window.setTimeout(() => {
        finishDismiss({ focusName: false })
      }, SUCCESS_EXIT_MS)
    }, delay)

    return () => {
      if (dismissTimerRef.current !== null) {
        window.clearTimeout(dismissTimerRef.current)
        dismissTimerRef.current = null
      }
      if (timerStartedAtRef.current > 0) {
        const elapsed = Date.now() - timerStartedAtRef.current
        remainingMsRef.current = Math.max(0, remainingMsRef.current - elapsed)
        timerStartedAtRef.current = 0
      }
    }
  }, [status, isExiting, isPaused, finishDismiss])

  function focusFirstInvalidField(validationErrors) {
    const firstField = FIELD_ORDER.find((field) => validationErrors[field])
    if (!firstField) return
    const target = document.getElementById(FIELD_ID_MAP[firstField])
    if (!target) return
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    target.scrollIntoView({
      behavior: prefersReduced ? 'auto' : 'smooth',
      block: 'center',
    })
    target.focus({ preventScroll: true })
  }

  function handleChange(event) {
    const { name, type, checked, value } = event.target
    const nextValue = type === 'checkbox' ? checked : value
    const nextValues = { ...values, [name]: nextValue }

    setValues(nextValues)

    if (apiErrorMessage) {
      setApiErrorMessage('')
    }

    if (touched[name] || errors[name]) {
      const nextError = validateField(name, nextValues)
      setErrors((prev) => {
        const updated = { ...prev }
        if (nextError) {
          updated[name] = nextError
        } else {
          delete updated[name]
        }
        if (
          status === 'validation_error' &&
          Object.keys(updated).length === 0
        ) {
          setStatus('idle')
        }
        return updated
      })
    }
  }

  function handleBlur(event) {
    const { name } = event.target
    if (name === 'website') return

    setTouched((prev) => ({ ...prev, [name]: true }))
    const fieldError = validateField(name, values)
    setErrors((prev) => {
      const updated = { ...prev }
      if (fieldError) {
        updated[name] = fieldError
      } else {
        delete updated[name]
      }
      return updated
    })
  }

  function handleResetForNewEnquiry() {
    finishDismiss({ focusName: true })
  }

  async function handleSubmit(event) {
    event.preventDefault()

    // Hard ref guard prevents duplicate requests from rapid double clicks
    if (inFlightRef.current || status === 'loading') {
      return
    }

    const allTouched = FIELD_ORDER.reduce((acc, field) => {
      acc[field] = true
      return acc
    }, {})
    setTouched(allTouched)

    const validationErrors = validateEnquiryForm(values)
    setErrors(validationErrors)
    setApiErrorMessage('')

    if (Object.keys(validationErrors).length > 0) {
      setStatus('validation_error')
      focusFirstInvalidField(validationErrors)
      return
    }

    const payload = buildEnquiryPayload(values)
    const controller = new AbortController()
    abortControllerRef.current = controller
    inFlightRef.current = true
    setStatus('loading')

    try {
      const response = await submitEnquiry(payload, {
        signal: controller.signal,
      })

      const savedData = response?.data || {}
      setSubmittedRecord({
        id: savedData.id || null,
        status: savedData.status || 'New',
        occasion: payload.occasion,
        quantityRequired: payload.quantityRequired,
        budgetPerHamper: payload.budgetPerHamper,
      })

      // Reset form, consent checkbox, and countdown ONLY after backend confirms insert
      clearSuccessTimers()
      remainingMsRef.current = SUCCESS_AUTO_DISMISS_MS
      setIsExiting(false)
      setIsHovered(false)
      setIsFocusedWithin(false)
      setValues(INITIAL_ENQUIRY_VALUES)
      setErrors({})
      setTouched({})
      setStatus('success')
    } catch (error) {
      if (error?.name === 'AbortError') {
        return
      }
      if (error?.fieldErrors && Object.keys(error.fieldErrors).length > 0) {
        setErrors((prev) => ({ ...prev, ...error.fieldErrors }))
        focusFirstInvalidField(error.fieldErrors)
      }
      setApiErrorMessage(error?.message || GENERIC_SUBMIT_ERROR)
      setStatus('api_error')
    } finally {
      inFlightRef.current = false
      abortControllerRef.current = null
    }
  }

  const isLoading = status === 'loading'
  const errorEntries = FIELD_ORDER.filter((field) => errors[field]).map(
    (field) => ({
      field,
      id: FIELD_ID_MAP[field],
      label: FIELD_LABELS[field],
      message: errors[field],
    }),
  )

  if (status === 'success' && submittedRecord) {
    return (
      <div
        className={`enquire-card enquire-card--success${
          isExiting ? ' enquire-card--exiting' : ''
        }`}
        role="status"
        aria-live="polite"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onFocusCapture={() => setIsFocusedWithin(true)}
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) {
            setIsFocusedWithin(false)
          }
        }}
      >
        <div className="enquire-success">
          <div className="enquire-success__seal">
            <CheckSealIcon />
          </div>

          <p className="enquire-success__eyebrow">ENQUIRY RECEIVED</p>
          <h2 className="enquire-success__heading">Thank you!</h2>
          <p className="enquire-success__copy">
            Thank you for reaching out to Polka Collective! Your enquiry has
            been submitted successfully. Our team will get back to you.
          </p>

          <dl className="enquire-success__details">
            <div className="enquire-success__row">
              <dt>Status</dt>
              <dd>
                <span className="enquire-success__badge">
                  {submittedRecord.status}
                </span>
              </dd>
            </div>
            <div className="enquire-success__row">
              <dt>Occasion</dt>
              <dd>{submittedRecord.occasion}</dd>
            </div>
            <div className="enquire-success__row">
              <dt>Quantity</dt>
              <dd>{submittedRecord.quantityRequired}</dd>
            </div>
            <div className="enquire-success__row">
              <dt>Budget per hamper</dt>
              <dd>
                ₹{submittedRecord.budgetPerHamper.toLocaleString('en-IN')}
              </dd>
            </div>
            {submittedRecord.id && (
              <div className="enquire-success__row">
                <dt>Reference</dt>
                <dd className="enquire-success__ref">{submittedRecord.id}</dd>
              </div>
            )}
          </dl>

          <button
            type="button"
            className="enquire-success__reset"
            onClick={handleResetForNewEnquiry}
          >
            Send another enquiry
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="enquire-card">
      <form
        className="enquire-form"
        onSubmit={handleSubmit}
        noValidate
        aria-busy={isLoading}
        aria-label="Polka Collective gifting enquiry form"
      >
        {/* Hidden honeypot field to quietly block basic automated spam */}
        <div className="enquire-honeypot" aria-hidden="true">
          <label htmlFor="enquiry-website">Website</label>
          <input
            id="enquiry-website"
            name="website"
            type="text"
            value={values.website}
            onChange={handleChange}
            tabIndex={-1}
            autoComplete="off"
          />
        </div>

        {status === 'validation_error' && errorEntries.length > 0 && (
          <div
            className="enquire-banner enquire-banner--validation"
            role="alert"
            aria-labelledby="enquire-error-summary-title"
          >
            <AlertIcon />
            <div className="enquire-banner__body">
              <h2
                id="enquire-error-summary-title"
                className="enquire-banner__title"
              >
                Please check {errorEntries.length}{' '}
                {errorEntries.length === 1 ? 'detail' : 'details'} before
                sending:
              </h2>
              <ul className="enquire-banner__list">
                {errorEntries.map((item) => (
                  <li key={item.field}>
                    <a
                      href={`#${item.id}`}
                      className="enquire-banner__link"
                      onClick={(event) => {
                        event.preventDefault()
                        document.getElementById(item.id)?.focus()
                      }}
                    >
                      {item.label}: {item.message}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* Row 1: Name * | Company name * */}
        <div className="enquire-form__row enquire-form__row--two">
          <FormField
            id={FIELD_ID_MAP.name}
            name="name"
            label="Name"
            type="text"
            value={values.name}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errors.name}
            required
            placeholder="Your name"
            autoComplete="name"
            maxLength={150}
            disabled={isLoading}
          />
          <FormField
            id={FIELD_ID_MAP.companyName}
            name="companyName"
            label="Company name"
            type="text"
            value={values.companyName}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errors.companyName}
            required
            placeholder="Your company name"
            autoComplete="organization"
            maxLength={200}
            disabled={isLoading}
          />
        </div>

        {/* Row 2: Email * | Phone * */}
        <div className="enquire-form__row enquire-form__row--two">
          <FormField
            id={FIELD_ID_MAP.email}
            name="email"
            label="Email"
            type="email"
            value={values.email}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errors.email}
            required
            placeholder="you@example.com"
            autoComplete="email"
            maxLength={254}
            disabled={isLoading}
          />
          <FormField
            id={FIELD_ID_MAP.phone}
            name="phone"
            label="Phone"
            type="tel"
            value={values.phone}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errors.phone}
            required
            placeholder="+91 98765 43210"
            autoComplete="tel"
            inputMode="tel"
            maxLength={20}
            disabled={isLoading}
          />
        </div>

        {/* Row 3: Occasion * */}
        <div className="enquire-form__row">
          <FormField
            id={FIELD_ID_MAP.occasion}
            name="occasion"
            label="Occasion"
            type="select"
            value={values.occasion}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errors.occasion}
            required
            placeholder="Select an option"
            options={OCCASION_OPTIONS}
            disabled={isLoading}
          />
        </div>

        {/* Row 4: Quantity required * | Budget per hamper * */}
        <div className="enquire-form__row enquire-form__row--two">
          <FormField
            id={FIELD_ID_MAP.quantityRequired}
            name="quantityRequired"
            label="Quantity required"
            type="select"
            value={values.quantityRequired}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errors.quantityRequired}
            required
            placeholder="Select an option"
            options={QUANTITY_OPTIONS}
            disabled={isLoading}
          />
          <FormField
            id={FIELD_ID_MAP.budgetPerHamper}
            name="budgetPerHamper"
            label="Budget per hamper"
            type="number"
            prefix="₹"
            value={values.budgetPerHamper}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errors.budgetPerHamper}
            required
            placeholder="e.g. 1500"
            inputMode="decimal"
            min="1"
            step="any"
            disabled={isLoading}
          />
        </div>

        {/* Row 5: How can we help? (Optional) */}
        <div className="enquire-form__row">
          <FormField
            id={FIELD_ID_MAP.message}
            name="message"
            label="How can we help?"
            type="textarea"
            rows={4}
            value={values.message}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errors.message}
            placeholder="Tell us about your idea or timeline."
            maxLength={2000}
            disabled={isLoading}
          />
        </div>

        {/* Privacy Consent */}
        <div
          className={`enquire-consent${
            errors.privacyConsent ? ' enquire-consent--error' : ''
          }`}
        >
          <label
            className="enquire-consent__label"
            htmlFor={FIELD_ID_MAP.privacyConsent}
          >
            <input
              id={FIELD_ID_MAP.privacyConsent}
              name="privacyConsent"
              type="checkbox"
              checked={values.privacyConsent}
              onChange={handleChange}
              onBlur={handleBlur}
              disabled={isLoading}
              required
              aria-required="true"
              aria-invalid={Boolean(errors.privacyConsent) || undefined}
              aria-describedby={
                errors.privacyConsent
                  ? `${FIELD_ID_MAP.privacyConsent}-error`
                  : undefined
              }
              className="enquire-consent__checkbox"
            />
            <span className="enquire-consent__text">
              I agree to Polka Collective using these details to respond to my
              enquiry, as described in the{' '}
              <span className="enquire-consent__policy">Privacy Policy</span>.
            </span>
          </label>

          {errors.privacyConsent && (
            <p
              id={`${FIELD_ID_MAP.privacyConsent}-error`}
              className="enquire-field__error enquire-consent__error"
              role="alert"
            >
              <AlertIcon />
              <span>{errors.privacyConsent}</span>
            </p>
          )}
        </div>

        {status === 'api_error' && apiErrorMessage && (
          <div className="enquire-banner enquire-banner--api" role="alert">
            <AlertIcon />
            <div className="enquire-banner__body">
              <p className="enquire-banner__message">{apiErrorMessage}</p>
            </div>
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          className={`enquire-submit${isLoading ? ' enquire-submit--loading' : ''}`}
          disabled={isLoading}
        >
          {isLoading ? (
            <>
              <span className="enquire-submit__spinner" aria-hidden="true" />
              <span>Submitting...</span>
            </>
          ) : (
            <>
              <span>SEND ENQUIRY</span>
              <span className="enquire-submit__arrow" aria-hidden="true">
                →
              </span>
            </>
          )}
        </button>
      </form>
    </div>
  )
}

export default EnquiryForm
