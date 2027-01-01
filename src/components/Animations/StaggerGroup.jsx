import { Children } from 'react'
import {
  REVEAL_DEFAULTS,
  resolveDuration,
  resolveVariant,
  useInView,
} from './useInView.js'
import './Reveal.css'

/**
 * Reveals direct children sequentially using a SINGLE IntersectionObserver
 * on the group container.
 */
function StaggerGroup({
  variant = REVEAL_DEFAULTS.variant,
  staggerDelay = REVEAL_DEFAULTS.staggerDelay,
  duration,
  delay = REVEAL_DEFAULTS.delay,
  distance = REVEAL_DEFAULTS.distance,
  threshold = 0.12,
  rootMargin = '0px 0px -30px 0px',
  once = REVEAL_DEFAULTS.once,
  disabled = REVEAL_DEFAULTS.disabled,
  as: Tag = 'div',
  className = '',
  itemClassName = '',
  style,
  children,
  ...rest
}) {
  const safeVariant = resolveVariant(variant)
  const resolvedDuration = resolveDuration(safeVariant, duration)
  const [ref, isVisible] = useInView({ threshold, rootMargin, once, disabled })

  const items = Children.toArray(children)

  const mergedStyle = {
    '--_stagger-step': `${Math.max(0, Number(staggerDelay) || 0)}ms`,
    '--_stagger-base-delay': `${Math.max(0, Number(delay) || 0)}ms`,
    '--_duration': `${resolvedDuration}ms`,
    '--_distance': `${Math.max(0, Number(distance) || 0)}px`,
    ...style,
  }

  const classes = [
    'polka-stagger',
    `polka-stagger--${safeVariant}`,
    isVisible ? 'is-visible' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  const itemClasses = ['polka-stagger__item', itemClassName]
    .filter(Boolean)
    .join(' ')

  return (
    <Tag ref={ref} className={classes} style={mergedStyle} {...rest}>
      {items.map((child, index) => (
        <div
          key={child?.key ?? index}
          className={itemClasses}
          style={{ '--stagger-index': index }}
        >
          {child}
        </div>
      ))}
    </Tag>
  )
}

export default StaggerGroup
