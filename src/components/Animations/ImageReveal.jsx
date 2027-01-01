import {
  REVEAL_DEFAULTS,
  VALID_DIRECTIONS,
  useInView,
} from './useInView.js'
import './Reveal.css'

/**
 * Editorial image reveal using a GPU-friendly clip-path curtain combined
 * with a gentle scale settle. Preserves intrinsic responsive sizing.
 */
function ImageReveal({
  direction = 'up',
  duration = REVEAL_DEFAULTS.imageDuration,
  delay = REVEAL_DEFAULTS.delay,
  scale = 1.08,
  threshold = REVEAL_DEFAULTS.threshold,
  rootMargin = REVEAL_DEFAULTS.rootMargin,
  once = REVEAL_DEFAULTS.once,
  disabled = REVEAL_DEFAULTS.disabled,
  className = '',
  style,
  children,
  ...rest
}) {
  const safeDirection = VALID_DIRECTIONS.has(direction) ? direction : 'up'
  const [ref, isVisible] = useInView({ threshold, rootMargin, once, disabled })

  const mergedStyle = {
    '--_duration': `${Math.max(0, Number(duration) || 0)}ms`,
    '--_delay': `${Math.max(0, Number(delay) || 0)}ms`,
    '--_scale': Number.isFinite(scale) ? scale : 1.08,
    ...style,
  }

  const classes = [
    'polka-image-reveal',
    `polka-image-reveal--${safeDirection}`,
    isVisible ? 'is-visible' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div ref={ref} className={classes} style={mergedStyle} {...rest}>
      <div className="polka-image-reveal__mask">{children}</div>
    </div>
  )
}

export default ImageReveal
