import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import * as pdfjsLib from 'pdfjs-dist'
import pdfjsWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import polkaLogo from '../../assets/polka-logo-color.webp'
import { useCollectionAccess } from '../../context/collectionAccessStore.js'
import { fetchCataloguePdfBytes } from '../../services/collectionApi.js'
import './CollectionPdfViewer.css'

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorkerUrl

const MIN_ZOOM = 0.5
const MAX_ZOOM = 2.75
const ZOOM_STEP = 0.2

function ChevronLeftIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m15 6-6 6 6 6" />
    </svg>
  )
}

function ChevronRightIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m9 6 6 6-6 6" />
    </svg>
  )
}

function ZoomOutIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true">
      <circle cx="11" cy="11" r="6.5" />
      <path d="m20 20-4.2-4.2M8.2 11h5.6" />
    </svg>
  )
}

function ZoomInIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true">
      <circle cx="11" cy="11" r="6.5" />
      <path d="m20 20-4.2-4.2M8.2 11h5.6M11 8.2v5.6" />
    </svg>
  )
}

function FitWidthIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 5v14M20 5v14M8 12h8M10.5 9.5 8 12l2.5 2.5M13.5 9.5 16 12l-2.5 2.5" />
    </svg>
  )
}

function FitPageIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="5" y="3.5" width="14" height="17" rx="2" />
      <path d="M9.5 8.5 12 6l2.5 2.5M9.5 15.5 12 18l2.5-2.5" />
    </svg>
  )
}

function BackIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M19 12H5m6-6-6 6 6 6" />
    </svg>
  )
}

function CollectionPdfViewer() {
  const { inMemoryToken, openModal, revokeLocalAccess } = useCollectionAccess()

  const [loadState, setLoadState] = useState('loading') // 'loading' | 'ready' | 'error' | 'denied' | 'expired'
  const [errorMessage, setErrorMessage] = useState('')
  const [retryCount, setRetryCount] = useState(0)

  const [pdfDoc, setPdfDoc] = useState(null)
  const [numPages, setNumPages] = useState(0)
  const [currentPage, setCurrentPage] = useState(1)
  const [pageInput, setPageInput] = useState('1')
  const [zoomMode, setZoomMode] = useState('width') // 'width' | 'page' | 'manual'
  const [scale, setScale] = useState(1)
  const [containerSize, setContainerSize] = useState({ width: 900, height: 680 })
  const [isRenderingPage, setIsRenderingPage] = useState(false)

  const stageRef = useRef(null)
  const canvasRef = useRef(null)
  const renderTaskRef = useRef(null)

  // Track responsive stage dimensions for Fit to Width / Fit to Page
  useEffect(() => {
    const el = stageRef.current
    if (!el) return undefined

    const updateSize = () => {
      const rect = el.getBoundingClientRect()
      if (rect.width > 0) {
        setContainerSize({
          width: rect.width,
          height: Math.max(window.innerHeight - 230, 380),
        })
      }
    }

    updateSize()
    const observer =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(updateSize)
        : null
    if (observer) observer.observe(el)
    window.addEventListener('resize', updateSize)

    return () => {
      if (observer) observer.disconnect()
      window.removeEventListener('resize', updateSize)
    }
  }, [])

  // Fetch protected PDF bytes via authenticated backend endpoint and open in pdf.js
  useEffect(() => {
    const abortController = new AbortController()
    let active = true
    let loadedDoc = null

    async function loadPdf() {
      setLoadState('loading')
      setErrorMessage('')
      setPdfDoc(null)

      try {
        const pdfBytes = await fetchCataloguePdfBytes(inMemoryToken, {
          signal: abortController.signal,
        })
        if (!active) return

        const loadingTask = pdfjsLib.getDocument({
          data: pdfBytes,
          disableAutoFetch: false,
          isEvalSupported: false,
        })
        loadedDoc = await loadingTask.promise
        if (!active) {
          loadedDoc.destroy().catch(() => {})
          return
        }

        setPdfDoc(loadedDoc)
        setNumPages(loadedDoc.numPages)
        setCurrentPage(1)
        setPageInput('1')
        setLoadState('ready')
      } catch (error) {
        if (!active || error?.name === 'AbortError') return

        if (error?.status === 401 || error?.status === 403) {
          const expired = Boolean(error?.expired)
          setLoadState(expired ? 'expired' : 'denied')
          setErrorMessage(
            error?.message ||
              (expired
                ? 'Your catalogue access has expired.'
                : 'Catalogue access is unavailable.'),
          )
          revokeLocalAccess({ expired })
          return
        }

        setLoadState('error')
        setErrorMessage(
          error?.message ||
            'We could not load the catalogue right now. Please try again.',
        )
      }
    }

    loadPdf()

    return () => {
      active = false
      abortController.abort()
      if (loadedDoc) {
        loadedDoc.destroy().catch(() => {})
      }
    }
  }, [inMemoryToken, retryCount, revokeLocalAccess])

  // Render the active page onto HTML5 <canvas> with crisp HiDPI scaling
  useEffect(() => {
    if (loadState !== 'ready' || !pdfDoc || !canvasRef.current) {
      return undefined
    }

    let cancelled = false

    async function renderActivePage() {
      setIsRenderingPage(true)
      if (renderTaskRef.current) {
        try {
          renderTaskRef.current.cancel()
        } catch {
          // Ignore already finished render task
        }
        renderTaskRef.current = null
      }

      try {
        const page = await pdfDoc.getPage(currentPage)
        if (cancelled || !canvasRef.current) return

        const baseViewport = page.getViewport({ scale: 1 })
        const horizontalPadding = containerSize.width < 640 ? 24 : 56
        const availableWidth = Math.max(
          containerSize.width - horizontalPadding,
          240,
        )
        const availableHeight = Math.max(containerSize.height, 360)

        let nextScale = scale
        if (zoomMode === 'width') {
          nextScale = Math.min(availableWidth / baseViewport.width, 1.8)
        } else if (zoomMode === 'page') {
          nextScale = Math.min(
            availableWidth / baseViewport.width,
            availableHeight / baseViewport.height,
            2.0,
          )
        }
        nextScale = Math.min(Math.max(nextScale, MIN_ZOOM), MAX_ZOOM)

        if (zoomMode !== 'manual' && Math.abs(nextScale - scale) > 0.01) {
          setScale(nextScale)
        }

        const viewport = page.getViewport({ scale: nextScale })
        const dpr = Math.min(window.devicePixelRatio || 1, 2)
        const canvas = canvasRef.current
        const context = canvas.getContext('2d', { alpha: false })

        canvas.width = Math.floor(viewport.width * dpr)
        canvas.height = Math.floor(viewport.height * dpr)
        canvas.style.width = `${Math.floor(viewport.width)}px`
        canvas.style.height = `${Math.floor(viewport.height)}px`

        context.setTransform(dpr, 0, 0, dpr, 0, 0)
        context.fillStyle = '#FFFFFF'
        context.fillRect(0, 0, viewport.width, viewport.height)

        const task = page.render({
          canvasContext: context,
          viewport,
        })
        renderTaskRef.current = task
        await task.promise
      } catch (error) {
        if (
          !cancelled &&
          error?.name !== 'RenderingCancelledException'
        ) {
          setLoadState('error')
          setErrorMessage(
            'Unable to render this page of the catalogue. Please try again.',
          )
        }
      } finally {
        if (!cancelled) {
          setIsRenderingPage(false)
        }
      }
    }

    renderActivePage()

    return () => {
      cancelled = true
      if (renderTaskRef.current) {
        try {
          renderTaskRef.current.cancel()
        } catch {
          // Ignore
        }
        renderTaskRef.current = null
      }
    }
  }, [loadState, pdfDoc, currentPage, zoomMode, scale, containerSize])

  const goToPage = useCallback(
    (pageNumber) => {
      if (!numPages) return
      const clamped = Math.min(Math.max(pageNumber, 1), numPages)
      setCurrentPage(clamped)
      setPageInput(String(clamped))
      if (stageRef.current) {
        stageRef.current.scrollTo({ top: 0, behavior: 'smooth' })
      }
    },
    [numPages],
  )

  const handleZoomIn = useCallback(() => {
    setZoomMode('manual')
    setScale((prev) => Math.min(Number((prev + ZOOM_STEP).toFixed(2)), MAX_ZOOM))
  }, [])

  const handleZoomOut = useCallback(() => {
    setZoomMode('manual')
    setScale((prev) => Math.max(Number((prev - ZOOM_STEP).toFixed(2)), MIN_ZOOM))
  }, [])

  // Keyboard shortcuts when viewing the catalogue
  useEffect(() => {
    if (loadState !== 'ready') return undefined

    function handleKeyDown(event) {
      const tag = event.target?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return

      // Polite block of common save/print shortcuts inside the viewer
      if (
        (event.ctrlKey || event.metaKey) &&
        (event.key.toLowerCase() === 's' || event.key.toLowerCase() === 'p')
      ) {
        event.preventDefault()
        return
      }

      if (event.key === 'ArrowLeft' || event.key === 'PageUp') {
        event.preventDefault()
        goToPage(currentPage - 1)
      } else if (event.key === 'ArrowRight' || event.key === 'PageDown') {
        event.preventDefault()
        goToPage(currentPage + 1)
      } else if (event.key === '+' || event.key === '=') {
        event.preventDefault()
        handleZoomIn()
      } else if (event.key === '-') {
        event.preventDefault()
        handleZoomOut()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [loadState, currentPage, goToPage, handleZoomIn, handleZoomOut])

  function handlePageInputSubmit(event) {
    event.preventDefault()
    const parsed = Number.parseInt(pageInput, 10)
    if (Number.isFinite(parsed)) {
      goToPage(parsed)
    } else {
      setPageInput(String(currentPage))
    }
  }

  return (
    <section
      className="pdf-viewer"
      aria-label="Polka Collective Product Catalogue Viewer"
    >
      {/* Subtle branded viewer header */}
      <div className="pdf-viewer__header">
        <div className="pdf-viewer__brand">
          <img
            src={polkaLogo}
            alt="Polka Collective"
            width="132"
            height="42"
            className="pdf-viewer__logo"
          />
          <span className="pdf-viewer__divider" aria-hidden="true" />
          <div>
            <p className="pdf-viewer__eyebrow">READ-ONLY EDITION</p>
            <h1 className="pdf-viewer__title">Our Collection</h1>
          </div>
        </div>

        <Link to="/" className="pdf-viewer__back">
          <BackIcon />
          <span>Back to Home</span>
        </Link>
      </div>

      {/* Controls bar (zero download or print controls) */}
      {loadState === 'ready' && (
        <div
          className="pdf-viewer__toolbar"
          role="toolbar"
          aria-label="Catalogue navigation and zoom controls"
        >
          <div className="pdf-viewer__group">
            <button
              type="button"
              className="pdf-viewer__btn"
              onClick={() => goToPage(currentPage - 1)}
              disabled={currentPage <= 1}
              aria-label="Previous page"
            >
              <ChevronLeftIcon />
              <span className="pdf-viewer__btn-label">Prev</span>
            </button>

            <form
              className="pdf-viewer__page-form"
              onSubmit={handlePageInputSubmit}
            >
              <label htmlFor="catalogue-page-input" className="pdf-viewer__sr-only">
                Current page
              </label>
              <input
                id="catalogue-page-input"
                type="text"
                inputMode="numeric"
                className="pdf-viewer__page-input"
                value={pageInput}
                onChange={(e) =>
                  setPageInput(e.target.value.replace(/\D/g, ''))
                }
                onBlur={handlePageInputSubmit}
                aria-label="Page number"
              />
              <span className="pdf-viewer__page-total">
                / {numPages}
              </span>
            </form>

            <button
              type="button"
              className="pdf-viewer__btn"
              onClick={() => goToPage(currentPage + 1)}
              disabled={currentPage >= numPages}
              aria-label="Next page"
            >
              <span className="pdf-viewer__btn-label">Next</span>
              <ChevronRightIcon />
            </button>
          </div>

          <div className="pdf-viewer__group">
            <button
              type="button"
              className="pdf-viewer__btn pdf-viewer__btn--icon"
              onClick={handleZoomOut}
              disabled={scale <= MIN_ZOOM}
              aria-label="Zoom out"
            >
              <ZoomOutIcon />
            </button>

            <span className="pdf-viewer__zoom-readout" aria-live="polite">
              {Math.round(scale * 100)}%
            </span>

            <button
              type="button"
              className="pdf-viewer__btn pdf-viewer__btn--icon"
              onClick={handleZoomIn}
              disabled={scale >= MAX_ZOOM}
              aria-label="Zoom in"
            >
              <ZoomInIcon />
            </button>

            <button
              type="button"
              className={`pdf-viewer__btn pdf-viewer__btn--fit${
                zoomMode === 'width' ? ' pdf-viewer__btn--active' : ''
              }`}
              onClick={() => setZoomMode('width')}
              aria-pressed={zoomMode === 'width'}
              aria-label="Fit to width"
            >
              <FitWidthIcon />
              <span className="pdf-viewer__btn-label">Fit width</span>
            </button>

            <button
              type="button"
              className={`pdf-viewer__btn pdf-viewer__btn--fit${
                zoomMode === 'page' ? ' pdf-viewer__btn--active' : ''
              }`}
              onClick={() => setZoomMode('page')}
              aria-pressed={zoomMode === 'page'}
              aria-label="Fit to page"
            >
              <FitPageIcon />
              <span className="pdf-viewer__btn-label">Fit page</span>
            </button>
          </div>
        </div>
      )}

      {/* Document stage (canvas only — context menu suppressed) */}
      <div
        ref={stageRef}
        className="pdf-viewer__stage"
        onContextMenu={(event) => event.preventDefault()}
      >
        {loadState === 'loading' && (
          <div className="pdf-viewer__state" role="status" aria-live="polite">
            <span className="pdf-viewer__spinner" aria-hidden="true" />
            <p className="pdf-viewer__state-title">Preparing your catalogue...</p>
            <p className="pdf-viewer__state-copy">
              Verifying your access and loading our curated gifting brochure.
            </p>
          </div>
        )}

        {loadState === 'denied' && (
          <div className="pdf-viewer__state" role="alert">
            <p className="pdf-viewer__eyebrow">ACCESS RESTRICTED</p>
            <h2 className="pdf-viewer__state-title">
              Catalogue access is unavailable
            </h2>
            <p className="pdf-viewer__state-copy">
              {errorMessage ||
                'Please submit the Our Collection access request form to unlock the catalogue.'}
            </p>
            <div className="pdf-viewer__state-actions">
              <button
                type="button"
                className="pdf-viewer__cta"
                onClick={(event) => openModal(event.currentTarget)}
              >
                Request Access <span aria-hidden="true">→</span>
              </button>
              <Link to="/" className="pdf-viewer__cta-ghost">
                Return Home
              </Link>
            </div>
          </div>
        )}

        {loadState === 'expired' && (
          <div className="pdf-viewer__state" role="alert">
            <p className="pdf-viewer__eyebrow">ACCESS EXPIRED</p>
            <h2 className="pdf-viewer__state-title">
              Your catalogue link has expired
            </h2>
            <p className="pdf-viewer__state-copy">
              {errorMessage ||
                'Please share your details again so we can reopen the catalogue for you.'}
            </p>
            <div className="pdf-viewer__state-actions">
              <button
                type="button"
                className="pdf-viewer__cta"
                onClick={(event) => openModal(event.currentTarget)}
              >
                Request Access Again <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>
        )}

        {loadState === 'error' && (
          <div className="pdf-viewer__state" role="alert">
            <p className="pdf-viewer__eyebrow">UNABLE TO LOAD</p>
            <h2 className="pdf-viewer__state-title">
              Something interrupted the catalogue
            </h2>
            <p className="pdf-viewer__state-copy">
              {errorMessage ||
                'We could not load the brochure right now. Please try again.'}
            </p>
            <div className="pdf-viewer__state-actions">
              <button
                type="button"
                className="pdf-viewer__cta"
                onClick={() => setRetryCount((count) => count + 1)}
              >
                Try Again
              </button>
              <Link to="/" className="pdf-viewer__cta-ghost">
                Return Home
              </Link>
            </div>
          </div>
        )}

        {loadState === 'ready' && (
          <div className="pdf-viewer__canvas-wrap">
            <canvas
              ref={canvasRef}
              className={`pdf-viewer__canvas${
                isRenderingPage ? ' pdf-viewer__canvas--rendering' : ''
              }`}
              aria-label={`Polka Collective catalogue page ${currentPage} of ${numPages}`}
            />
          </div>
        )}
      </div>

      {/* Subtle footer note */}
      <p className="pdf-viewer__note">
        View-only brochure for Polka Collective guests. For enquiries or bulk
        pricing, visit <Link to="/enquire-now">Enquire Now</Link>.
      </p>
    </section>
  )
}

export default CollectionPdfViewer
