import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import './Button.css'

const VALID_VARIANTS = new Set(['primary', 'secondary'])

function Button({
  variant = 'primary',
  to,
  type = 'button',
  onClick,
  text,
  children,
  arrow = false,
  disabled = false,
  tabIndex,
  className = '',
  ...rest
}) {
  const controlRef = useRef(null)
  const rippleRef = useRef(null)
  const pressTimerRef = useRef(null)

  const resolvedVariant = VALID_VARIANTS.has(variant) ? variant : 'primary'
  const label = children ?? text

  useEffect(() => {
    return () => {
      if (pressTimerRef.current) {
        window.clearTimeout(pressTimerRef.current)
      }
    }
  }, [])

  function triggerFeedback(x, y) {
    const controlEl = controlRef.current
    const rippleEl = rippleRef.current
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (controlEl) {
      controlEl.classList.add('polka-btn--pressed')
      if (pressTimerRef.current) {
        window.clearTimeout(pressTimerRef.current)
      }
      pressTimerRef.current = window.setTimeout(() => {
        controlEl.classList.remove('polka-btn--pressed')
      }, 140)
    }

    if (!rippleEl || prefersReduced) {
      return
    }

    rippleEl.style.setProperty('--ripple-x', x === null ? '50%' : `${x}px`)
    rippleEl.style.setProperty('--ripple-y', y === null ? '50%' : `${y}px`)
    rippleEl.classList.remove('polka-btn__ripple--active')
    // Force reflow so rapid clicks replay the ripple from the new pointer origin
    void rippleEl.offsetWidth
    rippleEl.classList.add('polka-btn__ripple--active')
  }

  function handlePointerDown(event) {
    if (disabled || event.button !== 0) {
      return
    }
    const rect = event.currentTarget.getBoundingClientRect()
    triggerFeedback(event.clientX - rect.left, event.clientY - rect.top)
  }

  function handleKeyDown(event) {
    if (disabled) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
      }
      return
    }
    if ((event.key === 'Enter' || event.key === ' ') && !event.repeat) {
      triggerFeedback(null, null)
    }
  }

  function handleClick(event) {
    if (disabled) {
      event.preventDefault()
      event.stopPropagation()
      return
    }
    if (onClick) {
      onClick(event)
    }
  }

  const classes = [
    'polka-btn',
    `polka-btn--${resolvedVariant}`,
    disabled ? 'polka-btn--disabled' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  const inner = (
    <>
      <span ref={rippleRef} className="polka-btn__ripple" aria-hidden="true" />
      <span className="polka-btn__content">
        <span className="polka-btn__label">{label}</span>
        {arrow && (
          <span className="polka-btn__arrow" aria-hidden="true">
            →
          </span>
        )}
      </span>
    </>
  )

  if (to) {
    return (
      <Link
        {...rest}
        ref={controlRef}
        to={to}
        className={classes}
        aria-disabled={disabled || undefined}
        tabIndex={disabled ? -1 : tabIndex}
        onPointerDown={handlePointerDown}
        onKeyDown={handleKeyDown}
        onClick={handleClick}
      >
        {inner}
      </Link>
    )
  }

  return (
    <button
      {...rest}
      ref={controlRef}
      type={type}
      className={classes}
      tabIndex={tabIndex}
      disabled={disabled}
      onPointerDown={handlePointerDown}
      onKeyDown={handleKeyDown}
      onClick={handleClick}
    >
      {inner}
    </button>
  )
}

export default Button
