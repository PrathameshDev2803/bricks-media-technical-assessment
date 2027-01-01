import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import polkaLogo from '../assets/polka-logo-color.webp'
import './Header.css'

const NAV_ITEMS = [
  { label: 'Home', to: '/', Icon: HomeIcon },
  { label: 'Our Story', to: '/our-story', Icon: LeafIcon },
  { label: 'Our Collection', to: '/our-collection', Icon: GiftIcon },
  { label: 'Experience', to: '/experience', Icon: SparklesIcon },
]

function isRouteActive(pathname, target) {
  if (target === '/') {
    return pathname === '/'
  }
  return pathname === target || pathname.startsWith(`${target}/`)
}

function HomeIcon() {
  return (
    <svg
      className="polka-header__icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5 9.5V20h5v-5h4v5h5V9.5" />
    </svg>
  )
}

function LeafIcon() {
  return (
    <svg
      className="polka-header__icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M5 19c0-7.5 5.5-13 14-14-1 8.5-6.5 14-14 14Z" />
      <path d="M5 19l7-7" />
    </svg>
  )
}

function GiftIcon() {
  return (
    <svg
      className="polka-header__icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <rect x="3" y="8" width="18" height="4" rx="1" />
      <path d="M5 12v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8" />
      <path d="M12 8v13" />
      <path d="M12 8C10.5 5 8 4 6.5 5.2S7.5 8 12 8Z" />
      <path d="M12 8c1.5-3 4-4 5.5-2.8S16.5 8 12 8Z" />
    </svg>
  )
}

function SparklesIcon() {
  return (
    <svg
      className="polka-header__icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M12 4l1.3 3.7L17 9l-3.7 1.3L12 14l-1.3-3.7L7 9l3.7-1.3L12 4Z" />
      <path d="M6 15l.7 1.8L8.5 17.5l-1.8.7L6 20l-.7-1.8-1.8-.7 1.8-.7L6 15Z" />
      <path d="M18.5 14l.6 1.5 1.4.5-1.4.6-.6 1.4-.5-1.4-1.5-.6 1.5-.5.5-1.5Z" />
    </svg>
  )
}

function ToggleLines() {
  return (
    <span className="polka-header__toggle-lines" aria-hidden="true">
      <span className="polka-header__toggle-bar" />
      <span className="polka-header__toggle-bar" />
      <span className="polka-header__toggle-bar" />
    </span>
  )
}

function MobilePanelDecor() {
  return (
    <div className="polka-header__mobile-decor" aria-hidden="true">
      <svg
        className="polka-header__mobile-sprig"
        viewBox="0 0 180 140"
        fill="none"
        focusable="false"
      >
        <path
          d="M10 132c24-28 52-58 84-86"
          stroke="var(--gold)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M28 112C12 92 14 70 28 56c16 14 16 36 0 56Z"
          stroke="var(--gold)"
          strokeWidth="1.35"
          strokeLinejoin="round"
        />
        <path
          d="M48 92C32 70 36 46 54 32c14 18 12 42-6 60Z"
          stroke="var(--gold)"
          strokeWidth="1.35"
          strokeLinejoin="round"
        />
        <path
          d="M74 66c8-20 26-34 46-32-6 20-24 34-46 32Z"
          stroke="var(--gold)"
          strokeWidth="1.35"
          strokeLinejoin="round"
        />
        <path
          d="M36 112c20-10 42-8 60 2-16 12-40 12-60-2Z"
          stroke="var(--gold)"
          strokeWidth="1.35"
          strokeLinejoin="round"
        />
        <path
          d="M62 84c20-10 42-6 58 6-18 12-40 10-58-6Z"
          stroke="var(--gold)"
          strokeWidth="1.35"
          strokeLinejoin="round"
        />
      </svg>

      <svg
        className="polka-header__mobile-corner"
        viewBox="0 0 220 220"
        fill="none"
        focusable="false"
      >
        <path
          d="M220 56c-46 22-74 60-88 102-10 28-24 46-54 62h142V56Z"
          fill="var(--pink)"
          opacity="0.72"
        />
        <path
          d="M220 96c-42 6-66 34-80 68-14 34-40 48-78 56h158V96Z"
          fill="var(--purple)"
          opacity="0.72"
        />
        <path
          d="M220 34c-58 28-92 78-114 128-14 30-32 46-66 58"
          stroke="var(--gold)"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
    </div>
  )
}

function DecorativeAccents() {
  return (
    <div className="polka-header__decor" aria-hidden="true">
      {/* Top-left soft pink shape and fine gold curve */}
      <svg
        className="polka-header__corner polka-header__corner--top-left"
        viewBox="0 0 180 120"
        fill="none"
        focusable="false"
      >
        <path
          d="M0 0h118c-8 24-28 40-56 42C36 44 18 58 0 80V0Z"
          fill="var(--pink)"
          opacity="0.7"
        />
        <path
          d="M150 0c-22 30-48 44-82 48-28 4-50 18-68 42"
          stroke="var(--gold)"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
      </svg>

      {/* Bottom-left botanical sprig and sweeping gold line */}
      <svg
        className="polka-header__corner polka-header__corner--bottom-left"
        viewBox="0 0 380 96"
        fill="none"
        focusable="false"
      >
        <path
          d="M10 92c12-18 30-34 54-46"
          stroke="var(--gold)"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
        <path
          d="M14 82C4 66 2 50 10 38c10 10 14 26 4 44Z"
          stroke="var(--gold)"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path
          d="M28 70C18 52 20 34 32 24c8 12 8 30-4 46Z"
          stroke="var(--gold)"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path
          d="M44 58c8-16 24-24 38-20-6 14-20 24-38 20Z"
          stroke="var(--gold)"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path
          d="M20 88c14-8 32-8 46-2-12 10-30 12-46 2Z"
          stroke="var(--gold)"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path
          d="M0 90c95 10 168-22 252-10 42 6 82 14 128 16"
          stroke="var(--gold)"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
      </svg>

      {/* Top-right soft purple shape */}
      <svg
        className="polka-header__corner polka-header__corner--top-right"
        viewBox="0 0 180 110"
        fill="none"
        focusable="false"
      >
        <path
          d="M180 0H48c16 26 44 30 70 38 26 8 42 26 62 56V0Z"
          fill="var(--purple)"
          opacity="0.72"
        />
      </svg>

      {/* Bottom-right soft pink shape and sweeping gold line */}
      <svg
        className="polka-header__corner polka-header__corner--bottom-right"
        viewBox="0 0 380 90"
        fill="none"
        focusable="false"
      >
        <path
          d="M380 86h-62c6-20 18-32 36-38 10-3 18-8 26-18v56Z"
          fill="var(--pink)"
          opacity="0.7"
        />
        <path
          d="M0 88c82-2 150-30 228-26 52 3 98 16 152 12"
          stroke="var(--gold)"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
      </svg>
    </div>
  )
}

function CtaBow() {
  return (
    <svg
      className="polka-header__cta-bow"
      viewBox="0 0 88 32"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M44 29C34 10 18 2 14 11c-3 8 10 18 30 18Z"
        stroke="var(--gold)"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M44 29C54 10 70 2 74 11c3 8-10 18-30 18Z"
        stroke="var(--gold)"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Header({ logoSrc = polkaLogo, logoAlt = 'Polka Collective' }) {
  const { pathname } = useLocation()
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isMenuPinned, setIsMenuPinned] = useState(false)
  const navRef = useRef(null)
  const pillRef = useRef(null)
  const linkRefs = useRef({})
  const hasPlacedRef = useRef(false)
  const ctaWrapRef = useRef(null)
  const ctaRippleRef = useRef(null)
  const pressTimerRef = useRef(null)
  const menuCloseTimerRef = useRef(null)
  const toggleRef = useRef(null)

  const activeItem = NAV_ITEMS.find(({ to }) => isRouteActive(pathname, to))
  const activePath = activeItem ? activeItem.to : null

  useLayoutEffect(() => {
    const navEl = navRef.current
    const pillEl = pillRef.current
    if (!navEl || !pillEl) {
      return undefined
    }

    function positionPill(shouldAnimate) {
      if (!activePath) {
        if (hasPlacedRef.current && shouldAnimate) {
          pillEl.classList.add('polka-header__active-pill--animated')
        } else {
          pillEl.classList.remove('polka-header__active-pill--animated')
        }
        pillEl.style.opacity = '0'
        return
      }

      const activeLink = linkRefs.current[activePath]
      if (!activeLink) {
        pillEl.style.opacity = '0'
        return
      }

      const navRect = navEl.getBoundingClientRect()
      const linkRect = activeLink.getBoundingClientRect()

      // Ignore hidden desktop nav on mobile widths
      if (navRect.width === 0 || linkRect.width === 0) {
        return
      }

      if (shouldAnimate && hasPlacedRef.current) {
        pillEl.classList.add('polka-header__active-pill--animated')
      } else {
        pillEl.classList.remove('polka-header__active-pill--animated')
      }

      const offsetLeft = linkRect.left - navRect.left
      pillEl.style.width = `${linkRect.width}px`
      pillEl.style.height = `${linkRect.height}px`
      pillEl.style.transform = `translate3d(${offsetLeft}px, -50%, 0)`
      pillEl.style.opacity = '1'
      hasPlacedRef.current = true
    }

    positionPill(hasPlacedRef.current)

    function handleResize() {
      positionPill(false)
    }

    window.addEventListener('resize', handleResize)

    let isCancelled = false
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!isCancelled) {
          positionPill(false)
        }
      })
    }

    return () => {
      isCancelled = true
      window.removeEventListener('resize', handleResize)
    }
  }, [activePath])

  function openMenu() {
    if (menuCloseTimerRef.current) {
      window.clearTimeout(menuCloseTimerRef.current)
      menuCloseTimerRef.current = null
    }
    setIsMenuPinned(true)
    setIsMenuOpen(true)
  }

  function closeMenu({ restoreFocus = false } = {}) {
    if (menuCloseTimerRef.current) {
      window.clearTimeout(menuCloseTimerRef.current)
      menuCloseTimerRef.current = null
    }

    setIsMenuOpen(false)
    if (restoreFocus) {
      toggleRef.current?.focus({ preventScroll: true })
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (prefersReduced) {
      setIsMenuPinned(false)
      return
    }

    // Keep header pinned and menu mounted until the 480ms closing animation finishes
    menuCloseTimerRef.current = window.setTimeout(() => {
      setIsMenuPinned(false)
      menuCloseTimerRef.current = null
    }, 480)
  }

  function toggleMenu() {
    if (isMenuOpen) {
      closeMenu()
    } else {
      openMenu()
    }
  }

  // Lock background scroll once for the entire open + close animation lifecycle.
  // Keeping this keyed solely on isMenuPinned prevents overflow thrashing when X is tapped.
  useEffect(() => {
    if (!isMenuPinned) {
      return undefined
    }

    // Lock scrolling on <html> ONLY (never <body>): setting overflow:hidden on
    // <body> breaks position:sticky inside <header> and shifts the X button off-screen.
    const previousHtmlOverflow = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'

    function handleResizeClose() {
      if (window.innerWidth > 1024) {
        if (menuCloseTimerRef.current) {
          window.clearTimeout(menuCloseTimerRef.current)
          menuCloseTimerRef.current = null
        }
        setIsMenuOpen(false)
        setIsMenuPinned(false)
      }
    }

    window.addEventListener('resize', handleResizeClose)
    return () => {
      document.documentElement.style.overflow = previousHtmlOverflow
      window.removeEventListener('resize', handleResizeClose)
    }
  }, [isMenuPinned])

  useEffect(() => {
    if (!isMenuOpen) {
      return undefined
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        closeMenu({ restoreFocus: true })
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isMenuOpen])

  useEffect(() => {
    let rafId = null

    function updateScrollState() {
      rafId = null
      if (isMenuPinned) return
      const y = window.scrollY || window.pageYOffset || 0
      setIsScrolled((prev) => {
        if (!prev && y > 92) return true
        if (prev && y < 40) return false
        return prev
      })
    }

    function handleScroll() {
      if (rafId !== null) return
      rafId = window.requestAnimationFrame(updateScrollState)
    }

    updateScrollState()
    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => {
      window.removeEventListener('scroll', handleScroll)
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId)
      }
    }
  }, [isMenuPinned])

  useEffect(() => {
    return () => {
      if (pressTimerRef.current) {
        window.clearTimeout(pressTimerRef.current)
      }
      if (menuCloseTimerRef.current) {
        window.clearTimeout(menuCloseTimerRef.current)
      }
    }
  }, [])

  function triggerCtaFeedback(x, y) {
    const wrapEl = ctaWrapRef.current
    const rippleEl = ctaRippleRef.current
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (wrapEl) {
      wrapEl.classList.add('polka-header__cta-wrap--pressed')
      if (pressTimerRef.current) {
        window.clearTimeout(pressTimerRef.current)
      }
      pressTimerRef.current = window.setTimeout(() => {
        wrapEl.classList.remove('polka-header__cta-wrap--pressed')
      }, 140)
    }

    if (!rippleEl || prefersReduced) {
      return
    }

    rippleEl.style.setProperty('--ripple-x', x === null ? '50%' : `${x}px`)
    rippleEl.style.setProperty('--ripple-y', y === null ? '50%' : `${y}px`)
    rippleEl.classList.remove('polka-header__cta-ripple--active')
    // Force reflow so rapid consecutive clicks replay the ripple from the new origin
    void rippleEl.offsetWidth
    rippleEl.classList.add('polka-header__cta-ripple--active')
  }

  function handleCtaPointerDown(event) {
    if (event.button !== 0) {
      return
    }
    const rect = event.currentTarget.getBoundingClientRect()
    triggerCtaFeedback(
      event.clientX - rect.left,
      event.clientY - rect.top
    )
  }

  function handleCtaKeyDown(event) {
    if (event.repeat) {
      return
    }
    if (event.key === ' ') {
      event.preventDefault()
      triggerCtaFeedback(null, null)
      event.currentTarget.click()
    } else if (event.key === 'Enter') {
      triggerCtaFeedback(null, null)
    }
  }

  const isEnquireActive = isRouteActive(pathname, '/enquire-now')

  return (
    <header
      className={`polka-header${
        isScrolled ? ' polka-header--scrolled' : ''
      }${isMenuPinned ? ' polka-header--menu-pinned' : ''}${
        isMenuOpen ? ' polka-header--menu-open' : ''
      }`}
    >
      <DecorativeAccents />

      <div className="polka-header__inner">
        <Link
          to="/"
          className="polka-header__brand"
          onClick={() => closeMenu()}
          aria-label="Polka Collective — Home"
        >
          <img
            src={logoSrc}
            alt={logoAlt}
            width="640"
            height="208"
            className="polka-header__logo-img"
          />
          <span className="polka-header__brand-divider" aria-hidden="true" />
          <span className="polka-header__tagline">
            The Gifting Collective
          </span>
        </Link>

        <nav
          ref={navRef}
          className="polka-header__nav"
          aria-label="Main navigation"
        >
          <span
            ref={pillRef}
            className="polka-header__active-pill"
            aria-hidden="true"
          />
          <ul className="polka-header__nav-list">
            {NAV_ITEMS.map(({ label, to, Icon }) => {
              const isActive = activePath === to
              return (
                <li key={to} className="polka-header__nav-item">
                  <Link
                    ref={(el) => {
                      if (el) {
                        linkRefs.current[to] = el
                      } else {
                        delete linkRefs.current[to]
                      }
                    }}
                    to={to}
                    className={`polka-header__nav-link${
                      isActive ? ' polka-header__nav-link--active' : ''
                    }`}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    <Icon />
                    <span>{label}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        <div ref={ctaWrapRef} className="polka-header__cta-wrap">
          <CtaBow />
          <Link
            to="/enquire-now"
            className={`polka-header__cta${
              isEnquireActive ? ' polka-header__cta--active' : ''
            }`}
            aria-current={isEnquireActive ? 'page' : undefined}
            onPointerDown={handleCtaPointerDown}
            onKeyDown={handleCtaKeyDown}
          >
            <svg
              className="polka-header__cta-plaque"
              viewBox="0 0 212 58"
              fill="none"
              aria-hidden="true"
              focusable="false"
            >
              <path
                d="M28 5h156c6 0 10 5 11 10 1 5 6 8 11 9 5 1 5 9 0 10-5 1-10 4-11 9-1 5-5 10-11 10H28c-6 0-10-5-11-10-1-5-6-8-11-9-5-1-5-9 0-10 5-1 10-4 11-9 1-5 5-10 11-10Z"
                fill="var(--teal)"
                stroke="var(--gold)"
                strokeWidth="1.6"
              />
            </svg>
            <span
              className="polka-header__cta-ripple-mask"
              aria-hidden="true"
            >
              <span
                ref={ctaRippleRef}
                className="polka-header__cta-ripple"
                onAnimationEnd={(event) => {
                  event.currentTarget.classList.remove(
                    'polka-header__cta-ripple--active'
                  )
                }}
              />
            </span>
            <span className="polka-header__cta-label">
              Enquire Now{' '}
              <span className="polka-header__cta-arrow" aria-hidden="true">
                →
              </span>
            </span>
          </Link>
        </div>

        <button
          ref={toggleRef}
          type="button"
          className={`polka-header__toggle${
            isMenuOpen ? ' polka-header__toggle--open' : ''
          }`}
          aria-expanded={isMenuOpen}
          aria-controls="polka-mobile-nav"
          aria-label={
            isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'
          }
          onClick={toggleMenu}
        >
          <ToggleLines />
        </button>
      </div>

      <nav
        id="polka-mobile-nav"
        className={`polka-header__mobile-nav${
          isMenuOpen ? ' polka-header__mobile-nav--open' : ''
        }`}
        aria-label="Mobile navigation"
        aria-hidden={!isMenuOpen}
        inert={!isMenuOpen}
      >
        <MobilePanelDecor />

        <div className="polka-header__mobile-content">
          <ul className="polka-header__mobile-list">
            {NAV_ITEMS.map(({ label, to, Icon }, index) => {
              const isActive = activePath === to
              return (
                <li
                  key={to}
                  className="polka-header__mobile-item"
                  style={{ '--item-index': index }}
                >
                  <Link
                    to={to}
                    tabIndex={isMenuOpen ? undefined : -1}
                    className={`polka-header__mobile-link${
                      isActive ? ' polka-header__mobile-link--active' : ''
                    }`}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => closeMenu()}
                  >
                    <Icon />
                    <span>{label}</span>
                  </Link>
                </li>
              )
            })}
          </ul>

          <div
            className="polka-header__mobile-cta-wrap"
            style={{ '--item-index': NAV_ITEMS.length }}
          >
            <CtaBow />
            <Link
              to="/enquire-now"
              tabIndex={isMenuOpen ? undefined : -1}
              className={`polka-header__mobile-cta${
                isEnquireActive ? ' polka-header__mobile-cta--active' : ''
              }`}
              aria-current={isEnquireActive ? 'page' : undefined}
              onClick={() => closeMenu()}
            >
              <svg
                className="polka-header__cta-plaque"
                viewBox="0 0 212 58"
                fill="none"
                aria-hidden="true"
                focusable="false"
              >
                <path
                  d="M28 5h156c6 0 10 5 11 10 1 5 6 8 11 9 5 1 5 9 0 10-5 1-10 4-11 9-1 5-5 10-11 10H28c-6 0-10-5-11-10-1-5-6-8-11-9-5-1-5-9 0-10 5-1 10-4 11-9 1-5 5-10 11-10Z"
                  fill="var(--teal)"
                  stroke="var(--gold)"
                  strokeWidth="1.6"
                />
              </svg>
              <span className="polka-header__cta-label">
                Enquire Now{' '}
                <span className="polka-header__cta-arrow" aria-hidden="true">
                  →
                </span>
              </span>
            </Link>
          </div>
        </div>
      </nav>
    </header>
  )
}

export default Header
