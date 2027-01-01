import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from './useInView.js'
import './Reveal.css'

// Single shared passive rAF-throttled scroll manager for all ParallaxImage instances.
const parallaxSubscribers = new Set()
let parallaxRafId = null
let isListenerAttached = false

function flushParallax() {
  parallaxRafId = null
  const disabledViewport =
    typeof window !== 'undefined' && window.innerWidth <= 768
  const reduced = prefersReducedMotion()

  parallaxSubscribers.forEach((entry) => {
    const { container, image, speed, maxOffset } = entry
    if (!container || !image) return

    if (disabledViewport || reduced) {
      image.style.setProperty('--parallax-offset', '0px')
      return
    }

    const rect = container.getBoundingClientRect()
    const viewportHeight = window.innerHeight || 1
    // Skip elements far outside the viewport to avoid wasted work.
    if (rect.bottom < -120 || rect.top > viewportHeight + 120) {
      return
    }

    const centerOffset = rect.top + rect.height / 2 - viewportHeight / 2
    const rawShift = -centerOffset * speed
    const clamped = Math.max(-maxOffset, Math.min(maxOffset, rawShift))
    image.style.setProperty('--parallax-offset', `${clamped.toFixed(1)}px`)
  })
}

function scheduleParallax() {
  if (parallaxRafId !== null) return
  parallaxRafId = window.requestAnimationFrame(flushParallax)
}

function subscribeParallax(entry) {
  parallaxSubscribers.add(entry)
  if (!isListenerAttached && typeof window !== 'undefined') {
    window.addEventListener('scroll', scheduleParallax, { passive: true })
    window.addEventListener('resize', scheduleParallax, { passive: true })
    isListenerAttached = true
  }
  scheduleParallax()

  return () => {
    parallaxSubscribers.delete(entry)
    if (parallaxSubscribers.size === 0 && isListenerAttached) {
      window.removeEventListener('scroll', scheduleParallax)
      window.removeEventListener('resize', scheduleParallax)
      if (parallaxRafId !== null) {
        window.cancelAnimationFrame(parallaxRafId)
        parallaxRafId = null
      }
      isListenerAttached = false
    }
  }
}

/**
 * Optional subtle scroll-linked parallax image frame.
 * Automatically disabled on viewports <= 768px and under reduced motion.
 */
function ParallaxImage({
  src,
  alt = '',
  speed = 0.12,
  maxOffset = 28,
  disabled = false,
  className = '',
  imgClassName = '',
  style,
  width,
  height,
  loading = 'lazy',
  ...imgProps
}) {
  const containerRef = useRef(null)
  const imageRef = useRef(null)

  useEffect(() => {
    if (disabled || typeof window === 'undefined') {
      return undefined
    }
    const entry = {
      container: containerRef.current,
      image: imageRef.current,
      speed: Number.isFinite(speed) ? speed : 0.12,
      maxOffset: Math.max(0, Number(maxOffset) || 0),
    }
    return subscribeParallax(entry)
  }, [speed, maxOffset, disabled])

  const classes = ['polka-parallax', className].filter(Boolean).join(' ')
  const imgClasses = ['polka-parallax__img', imgClassName]
    .filter(Boolean)
    .join(' ')

  return (
    <div ref={containerRef} className={classes} style={style}>
      <img
        ref={imageRef}
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading={loading}
        className={imgClasses}
        {...imgProps}
      />
    </div>
  )
}

export default ParallaxImage
