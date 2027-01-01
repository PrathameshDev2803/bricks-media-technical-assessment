import { useEffect, useRef, useState } from 'react'
import polkaLogo from '../../assets/polka-logo-color.webp'
import heroHamperImg from '../../assets/hero-hamper.jpg'
import { useCollectionAccess } from '../../context/collectionAccessStore.js'
import {
  COLLECTION_FIELD_IDS,
  COLLECTION_FIELD_ORDER,
  INITIAL_COLLECTION_VALUES,
  buildCollectionPayload,
  validateCollectionField,
  validateCollectionForm,
} from '../../utils/collectionValidation.js'
import {
  COLLECTION_GENERIC_ERROR,
  submitCollectionRequest,
} from '../../services/collectionApi.js'
import './CollectionAccessModal.css'

function CloseIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  )
}

function MiniGiftIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <rect x="3.5" y="9" width="17" height="4" rx="1" />
      <path d="M5.2 13v6.5a1 1 0 0 0 1 1h11.6a1 1 0 0 0 1-1V13" />
      <path d="M12 9v11.5" />
      <path d="M12 9c-1.6-3.2-4.1-4.1-5.4-2.8S7.8 9 12 9Z" />
      <path d="M12 9c1.6-3.2 4.1-4.1 5.4-2.8S16.2 9 12 9Z" />
    </svg>
  )
}

function UserIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="10" cy="6.8" r="3" />
      <path d="M4.2 16.5c.6-2.8 2.8-4.4 5.8-4.4s5.2 1.6 5.8 4.4" />
    </svg>
  )
}

function PhoneIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M6.4 3.5h2l1 3.2-1.6 1.2a10.4 10.4 0 0 0 4.3 4.3l1.2-1.6 3.2 1v2a1.7 1.7 0 0 1-1.8 1.7A12.4 12.4 0 0 1 4.7 5.3a1.7 1.7 0 0 1 1.7-1.8Z" />
    </svg>
  )
}

function MailIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <rect x="2.8" y="4.5" width="14.4" height="11" rx="2" />
      <path d="m3.5 6 6.5 4.8L16.5 6" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="12" cy="12" r="9.5" />
      <path d="m8 12.4 2.7 2.7 5.3-5.6" />
    </svg>
  )
}

function CornerSprig() {
  return (
    <svg
      className="collection-modal__sprig"
      viewBox="0 0 120 96"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M114 92C92 64 66 40 34 22"
        stroke="var(--gold)"
        strokeWidth="1.15"
        strokeLinecap="round"
      />
      <path
        d="M78 58c16-4 28-14 34-28-16 4-28 14-34 28Z"
        stroke="var(--gold)"
        strokeWidth="1.05"
        strokeLinejoin="round"
      />
      <path
        d="M54 38c14-8 22-20 22-34-14 8-22 20-22 34Z"
        stroke="var(--gold)"
        strokeWidth="1.05"
        strokeLinejoin="round"
      />
      <path
        d="M74 62c-16 4-28 14-34 28 16-4 28-14 34-28Z"
        stroke="var(--gold)"
        strokeWidth="1.05"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function CollectionAccessModal() {
  const { isModalOpen, closeModal, grantAccess } = useCollectionAccess()
  const [values, setValues] = useState(INITIAL_COLLECTION_VALUES)
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})
  // status: 'idle' | 'loading' | 'success' | 'api_error'
  const [status, setStatus] = useState('idle')
  const [apiError, setApiError] = useState('')
  const [isRendered, setIsRendered] = useState(false)
  const [isVisible, setIsVisible] = useState(false)

  const dialogRef = useRef(null)
  const firstInputRef = useRef(null)
  const inFlightRef = useRef(false)
  const abortRef = useRef(null)
  const closeTimerRef = useRef(null)
  const successTimerRef = useRef(null)

  // Manage smooth enter / exit animation lifecycle
  useEffect(() => {
    if (isModalOpen) {
      if (closeTimerRef.current) {
        window.clearTimeout(closeTimerRef.current)
        closeTimerRef.current = null
      }
      setIsRendered(true)
      const raf = window.requestAnimationFrame(() => {
        setIsVisible(true)
        window.requestAnimationFrame(() => {
          firstInputRef.current?.focus({ preventScroll: true })
        })
      })
      return () => window.cancelAnimationFrame(raf)
    }

    setIsVisible(false)
    if (!isRendered) return undefined

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    closeTimerRef.current = window.setTimeout(
      () => {
        setIsRendered(false)
        setStatus('idle')
        setErrors({})
        setTouched({})
        setApiError('')
      },
      prefersReduced ? 0 : 240,
    )

    return () => {
      if (closeTimerRef.current) {
        window.clearTimeout(closeTimerRef.current)
      }
    }
  }, [isModalOpen, isRendered])

  // Lock background scrolling on <html> (never <body>, keeping sticky header safe)
  useEffect(() => {
    if (!isRendered) return undefined
    const previousOverflow = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    return () => {
      document.documentElement.style.overflow = previousOverflow
    }
  }, [isRendered])

  // Escape key & focus trap inside dialog
  useEffect(() => {
    if (!isModalOpen) return undefined

    function handleKeyDown(event) {
      if (event.key === 'Escape' && status !== 'loading') {
        event.preventDefault()
        closeModal()
        return
      }

      if (event.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll(
          'a[href], button:not([disabled]), input:not([disabled]):not([tabindex="-1"]), [tabindex]:not([tabindex="-1"])',
        )
        if (!focusable.length) return
        const first = focusable[0]
        const last = focusable[focusable.length - 1]
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first.focus()
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isModalOpen, closeModal, status])

  // Cleanup pending timers / abort on unmount
  useEffect(() => {
    return () => {
      if (abortRef.current) abortRef.current.abort()
      if (successTimerRef.current) window.clearTimeout(successTimerRef.current)
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current)
    }
  }, [])

  if (!isRendered) return null

  function handleChange(event) {
    const { name, value } = event.target
    const nextValues = { ...values, [name]: value }
    setValues(nextValues)
    if (apiError) setApiError('')

    if (touched[name] || errors[name]) {
      const nextErr = validateCollectionField(name, nextValues)
      setErrors((prev) => {
        const updated = { ...prev }
        if (nextErr) updated[name] = nextErr
        else delete updated[name]
        return updated
      })
    }
  }

  function handleBlur(event) {
    const { name } = event.target
    if (name === 'website') return
    setTouched((prev) => ({ ...prev, [name]: true }))
    const nextErr = validateCollectionField(name, values)
    setErrors((prev) => {
      const updated = { ...prev }
      if (nextErr) updated[name] = nextErr
      else delete updated[name]
      return updated
    })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (inFlightRef.current || status === 'loading' || status === 'success') {
      return
    }

    const allTouched = { fullName: true, phone: true, email: true }
    setTouched(allTouched)
    const validationErrors = validateCollectionForm(values)
    setErrors(validationErrors)
    setApiError('')

    const firstInvalid = COLLECTION_FIELD_ORDER.find(
      (field) => validationErrors[field],
    )
    if (firstInvalid) {
      document.getElementById(COLLECTION_FIELD_IDS[firstInvalid])?.focus()
      return
    }

    const payload = buildCollectionPayload(values)
    const controller = new AbortController()
    abortRef.current = controller
    inFlightRef.current = true
    setStatus('loading')

    try {
      const result = await submitCollectionRequest(payload, {
        signal: controller.signal,
      })

      const token = result?.data?.accessToken
      const requestId = result?.data?.id

      setValues(INITIAL_COLLECTION_VALUES)
      setStatus('success')

      // Show brief warm confirmation before opening catalogue
      successTimerRef.current = window.setTimeout(() => {
        grantAccess({ accessToken: token, requestId })
      }, 650)
    } catch (error) {
      if (error?.name === 'AbortError') return
      if (error?.fieldErrors && Object.keys(error.fieldErrors).length > 0) {
        setErrors((prev) => ({ ...prev, ...error.fieldErrors }))
      }
      setApiError(error?.message || COLLECTION_GENERIC_ERROR)
      setStatus('api_error')
    } finally {
      inFlightRef.current = false
      abortRef.current = null
    }
  }

  const isLoading = status === 'loading'
  const isSuccess = status === 'success'

  function handleBackdropClick(event) {
    if (event.target === event.currentTarget && !isLoading) {
      closeModal()
    }
  }

  return (
    <div
      className={`collection-modal__backdrop${
        isVisible ? ' collection-modal__backdrop--open' : ''
      }`}
      onMouseDown={handleBackdropClick}
    >
      <div
        ref={dialogRef}
        className={`collection-modal__dialog${
          isVisible ? ' collection-modal__dialog--open' : ''
        }`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="collection-modal-title"
      >
        <button
          type="button"
          className="collection-modal__close"
          onClick={closeModal}
          disabled={isLoading}
          aria-label="Close registration modal"
        >
          <CloseIcon />
        </button>

        {/* Left floral hamper visual panel with curved gold divider arc */}
        <div className="collection-modal__media" aria-hidden="true">
          <img
            src={heroHamperImg}
            alt=""
            className="collection-modal__media-img"
          />
          <svg
            className="collection-modal__arc collection-modal__arc--desktop"
            viewBox="0 0 120 600"
            preserveAspectRatio="none"
            fill="none"
            focusable="false"
          >
            <path
              d="M120 0 H22 C96 170 96 430 22 600 H120 Z"
              fill="#FAF3EA"
            />
            <path
              d="M22 0 C96 170 96 430 22 600"
              stroke="#C9A227"
              strokeWidth="2"
            />
          </svg>
          <svg
            className="collection-modal__arc collection-modal__arc--mobile"
            viewBox="0 0 600 60"
            preserveAspectRatio="none"
            fill="none"
            focusable="false"
          >
            <path d="M0 60 V22 Q300 62 600 22 V60 Z" fill="#FAF3EA" />
            <path
              d="M0 22 Q300 62 600 22"
              stroke="#C9A227"
              strokeWidth="2"
            />
          </svg>
        </div>

        {/* Right cream registration form panel */}
        <div className="collection-modal__panel">
          <CornerSprig />

          <div className="collection-modal__content">
            <img
              src={polkaLogo}
              alt="Polka Collective"
              width="200"
              height="65"
              className="collection-modal__logo"
            />

            <h2 id="collection-modal-title" className="collection-modal__title">
              Explore Our Collection
            </h2>

            <div className="collection-modal__divider" aria-hidden="true">
              <span className="collection-modal__divider-line" />
              <span className="collection-modal__divider-icon">
                <MiniGiftIcon />
              </span>
              <span className="collection-modal__divider-line" />
            </div>

            {isSuccess ? (
              <div
                className="collection-modal__success"
                role="status"
                aria-live="polite"
              >
                <span className="collection-modal__success-icon">
                  <CheckIcon />
                </span>
                <p className="collection-modal__success-title">
                  Thank you! Welcome in.
                </p>
                <p className="collection-modal__success-copy">
                  Your details have been saved. Opening our curated gifting
                  catalogue now…
                </p>
              </div>
            ) : (
              <>
                <p className="collection-modal__subtitle">
                  Share a few details with us to access our curated gifting
                  catalogue.
                </p>

                <form
                  className="collection-modal__form"
                  onSubmit={handleSubmit}
                  noValidate
                  aria-busy={isLoading}
                >
                  {/* Hidden honeypot field */}
                  <div className="collection-modal__honeypot" aria-hidden="true">
                    <label htmlFor="collection-website">Website</label>
                    <input
                      id="collection-website"
                      name="website"
                      type="text"
                      value={values.website}
                      onChange={handleChange}
                      tabIndex={-1}
                      autoComplete="off"
                    />
                  </div>

                  {/* Full Name */}
                  <div
                    className={`collection-field${
                      errors.fullName ? ' collection-field--error' : ''
                    }`}
                  >
                    <label
                      htmlFor={COLLECTION_FIELD_IDS.fullName}
                      className="collection-field__label"
                    >
                      <span>Full Name</span>
                      <span className="collection-field__req" aria-hidden="true">
                        *
                      </span>
                    </label>
                    <div className="collection-field__wrap">
                      <span className="collection-field__icon" aria-hidden="true">
                        <UserIcon />
                      </span>
                      <input
                        ref={firstInputRef}
                        id={COLLECTION_FIELD_IDS.fullName}
                        name="fullName"
                        type="text"
                        value={values.fullName}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        disabled={isLoading}
                        required
                        autoComplete="name"
                        placeholder="Enter your full name"
                        maxLength={150}
                        aria-invalid={Boolean(errors.fullName) || undefined}
                        aria-describedby={
                          errors.fullName
                            ? `${COLLECTION_FIELD_IDS.fullName}-error`
                            : undefined
                        }
                        className="collection-field__input"
                      />
                    </div>
                    {errors.fullName && (
                      <p
                        id={`${COLLECTION_FIELD_IDS.fullName}-error`}
                        className="collection-field__error"
                        role="alert"
                      >
                        {errors.fullName}
                      </p>
                    )}
                  </div>

                  {/* Contact Number */}
                  <div
                    className={`collection-field${
                      errors.phone ? ' collection-field--error' : ''
                    }`}
                  >
                    <label
                      htmlFor={COLLECTION_FIELD_IDS.phone}
                      className="collection-field__label"
                    >
                      <span>Contact Number</span>
                      <span className="collection-field__req" aria-hidden="true">
                        *
                      </span>
                    </label>
                    <div className="collection-field__wrap">
                      <span className="collection-field__icon" aria-hidden="true">
                        <PhoneIcon />
                      </span>
                      <input
                        id={COLLECTION_FIELD_IDS.phone}
                        name="phone"
                        type="tel"
                        inputMode="tel"
                        value={values.phone}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        disabled={isLoading}
                        required
                        autoComplete="tel"
                        placeholder="Enter 10-digit mobile number"
                        maxLength={20}
                        aria-invalid={Boolean(errors.phone) || undefined}
                        aria-describedby={
                          errors.phone
                            ? `${COLLECTION_FIELD_IDS.phone}-error`
                            : undefined
                        }
                        className="collection-field__input"
                      />
                    </div>
                    {errors.phone && (
                      <p
                        id={`${COLLECTION_FIELD_IDS.phone}-error`}
                        className="collection-field__error"
                        role="alert"
                      >
                        {errors.phone}
                      </p>
                    )}
                  </div>

                  {/* Email Address */}
                  <div
                    className={`collection-field${
                      errors.email ? ' collection-field--error' : ''
                    }`}
                  >
                    <label
                      htmlFor={COLLECTION_FIELD_IDS.email}
                      className="collection-field__label"
                    >
                      <span>Email Address</span>
                      <span className="collection-field__req" aria-hidden="true">
                        *
                      </span>
                    </label>
                    <div className="collection-field__wrap">
                      <span className="collection-field__icon" aria-hidden="true">
                        <MailIcon />
                      </span>
                      <input
                        id={COLLECTION_FIELD_IDS.email}
                        name="email"
                        type="email"
                        value={values.email}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        disabled={isLoading}
                        required
                        autoComplete="email"
                        placeholder="Enter your email address"
                        maxLength={254}
                        aria-invalid={Boolean(errors.email) || undefined}
                        aria-describedby={
                          errors.email
                            ? `${COLLECTION_FIELD_IDS.email}-error`
                            : undefined
                        }
                        className="collection-field__input"
                      />
                    </div>
                    {errors.email && (
                      <p
                        id={`${COLLECTION_FIELD_IDS.email}-error`}
                        className="collection-field__error"
                        role="alert"
                      >
                        {errors.email}
                      </p>
                    )}
                  </div>

                  {status === 'api_error' && apiError && (
                    <p className="collection-modal__api-error" role="alert">
                      {apiError}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="collection-modal__submit"
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <>
                        <span
                          className="collection-modal__spinner"
                          aria-hidden="true"
                        />
                        <span>Submitting...</span>
                      </>
                    ) : (
                      <>
                        <span>Access Catalogue</span>
                        <span
                          className="collection-modal__arrow"
                          aria-hidden="true"
                        >
                          →
                        </span>
                      </>
                    )}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default CollectionAccessModal
