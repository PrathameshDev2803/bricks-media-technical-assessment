import { useEffect, useRef, useState } from 'react'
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
import { submitEnquiry } from '../../services/enquiriesApi.js'

const FIELD_LABELS = {
  name: 'Name',
  company: 'Company name',
  email: 'Email',
  phone: 'Phone',
  occasion: 'Occasion',
  quantityRequired: 'Quantity required',
  budgetPerHamper: 'Budget per hamper',
  message: 'How can we help?',
  consent: 'Privacy Policy consent',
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

function EnquiryForm() {
  const [values, setValues] = useState(INITIAL_ENQUIRY_VALUES)
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})
  // status: 'idle' | 'validation_error' | 'loading' | 'success' | 'api_error'
  const [status, setStatus] = useState('idle')
  const [apiErrorMessage, setApiErrorMessage] = useState('')
  const [submittedRecord, setSubmittedRecord] = useState(null)

  const inFlightRef = useRef(false)
  const errorSummaryRef = useRef(null)
  const successRef = useRef(null)
  const abortControllerRef = useRef(null)

  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort()
      }
    }
  }, [])

  useEffect(() => {
    if (status === 'validation_error' && errorSummaryRef.current) {
      errorSummaryRef.current.focus()
    }
    if (status === 'success' && successRef.current) {
      successRef.current.focus()
    }
  }, [status])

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
    setValues(INITIAL_ENQUIRY_VALUES)
    setErrors({})
    setTouched({})
    setApiErrorMessage('')
    setSubmittedRecord(null)
    setStatus('idle')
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
      if (errorSummaryRef.current) {
        errorSummaryRef.current.focus()
      }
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
      setSubmittedRecord({
        id: response?.id || response?.data?.id || null,
        status: response?.status || response?.data?.status || 'New',
        name: payload.name,
        email: payload.email,
        occasion: payload.occasion,
        quantityRequired: payload.quantityRequired,
        budgetPerHamper: payload.budgetPerHamper,
      })
      setStatus('success')
    } catch (error) {
      if (error?.name === 'AbortError') {
        return
      }
      if (error?.fieldErrors && Object.keys(error.fieldErrors).length > 0) {
        setErrors((prev) => ({ ...prev, ...error.fieldErrors }))
      }
      setApiErrorMessage(
        error?.message ||
          'We could not submit your enquiry right now. Please try again.',
      )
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
    const firstName = submittedRecord.name.split(/\s+/)[0] || 'there'

    return (
      <div
        ref={successRef}
        className="enquire-card enquire-card--success"
        role="status"
        aria-live="polite"
        tabIndex={-1}
      >
        <div className="enquire-success">
          <div className="enquire-success__seal">
            <CheckSealIcon />
          </div>

          <p className="enquire-success__eyebrow">ENQUIRY RECEIVED</p>
          <h2 className="enquire-success__heading">
            Thank you, {firstName}.
          </h2>
          <p className="enquire-success__copy">
            We&apos;ve received your gifting enquiry and sent a note to our
            team. We&apos;ll get back to you within 1–2 business days with
            curated options tailored to your needs.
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
        {status === 'validation_error' && errorEntries.length > 0 && (
          <div
            ref={errorSummaryRef}
            className="enquire-banner enquire-banner--validation"
            role="alert"
            tabIndex={-1}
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

        {/* Row 1: Name * | Company name */}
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
            maxLength={160}
            disabled={isLoading}
          />
          <FormField
            id={FIELD_ID_MAP.company}
            name="company"
            label="Company name"
            type="text"
            value={values.company}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errors.company}
            placeholder="Your company (optional)"
            autoComplete="organization"
            maxLength={180}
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
            maxLength={255}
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
            maxLength={24}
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
            inputMode="numeric"
            min="1"
            step="1"
            disabled={isLoading}
          />
        </div>

        {/* Row 5: How can we help? */}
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
            errors.consent ? ' enquire-consent--error' : ''
          }`}
        >
          <label className="enquire-consent__label" htmlFor={FIELD_ID_MAP.consent}>
            <input
              id={FIELD_ID_MAP.consent}
              name="consent"
              type="checkbox"
              checked={values.consent}
              onChange={handleChange}
              onBlur={handleBlur}
              disabled={isLoading}
              required
              aria-required="true"
              aria-invalid={Boolean(errors.consent) || undefined}
              aria-describedby={
                errors.consent ? `${FIELD_ID_MAP.consent}-error` : undefined
              }
              className="enquire-consent__checkbox"
            />
            <span className="enquire-consent__text">
              I agree to Polka Collective using these details to respond to my
              enquiry, as described in the{' '}
              <span className="enquire-consent__policy">Privacy Policy</span>.
            </span>
          </label>

          {errors.consent && (
            <p
              id={`${FIELD_ID_MAP.consent}-error`}
              className="enquire-field__error enquire-consent__error"
              role="alert"
            >
              <AlertIcon />
              <span>{errors.consent}</span>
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
              <span>SENDING ENQUIRY…</span>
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
