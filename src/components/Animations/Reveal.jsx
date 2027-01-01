import {
  REVEAL_DEFAULTS,
  resolveDuration,
  resolveVariant,
  useInView,
} from './useInView.js'
import './Reveal.css'

/**
 * Universal scroll-triggered reveal wrapper for Polka Collective.
 * Centralises viewport detection (via pooled IntersectionObserver) and
 * applies GPU-friendly CSS animation variants.
 */
function Reveal({
  variant = REVEAL_DEFAULTS.variant,
  duration,
  delay = REVEAL_DEFAULTS.delay,
  distance = REVEAL_DEFAULTS.distance,
  threshold = REVEAL_DEFAULTS.threshold,
  rootMargin = REVEAL_DEFAULTS.rootMargin,
  once = REVEAL_DEFAULTS.once,
  disabled = REVEAL_DEFAULTS.disabled,
  as: Tag = 'div',
  className = '',
  style,
  children,
  ...rest
}) {
  const safeVariant = resolveVariant(variant)
  const resolvedDuration = resolveDuration(safeVariant, duration)
  const [ref, isVisible] = useInView({ threshold, rootMargin, once, disabled })

  const mergedStyle = {
    '--_duration': `${resolvedDuration}ms`,
    '--_delay': `${Math.max(0, Number(delay) || 0)}ms`,
    '--_distance': `${Math.max(0, Number(distance) || 0)}px`,
    ...style,
  }

  const classes = [
    'polka-reveal',
    `polka-reveal--${safeVariant}`,
    isVisible ? 'is-visible' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <Tag ref={ref} className={classes} style={mergedStyle} {...rest}>
      {children}
    </Tag>
  )
}

export default Reveal
