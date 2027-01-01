import { useEffect, useRef, useState } from 'react'

export const REVEAL_DEFAULTS = {
  variant: 'fade-up',
  distance: 30,
  delay: 0,
  threshold: 0.15,
  rootMargin: '0px 0px -40px 0px',
  once: true,
  disabled: false,
  imageDuration: 900,
  staggerDelay: 120,
}

export const VARIANT_DURATIONS = {
  'fade-up': 600,
  'fade-down': 600,
  'fade-left': 650,
  'fade-right': 650,
  fade: 500,
  'zoom-in': 750,
  'zoom-out': 750,
}

export const VALID_VARIANTS = new Set(Object.keys(VARIANT_DURATIONS))

export const VALID_DIRECTIONS = new Set(['up', 'down', 'left', 'right'])

export function resolveVariant(variant) {
  return VALID_VARIANTS.has(variant) ? variant : REVEAL_DEFAULTS.variant
}

export function resolveDuration(variant, duration) {
  if (typeof duration === 'number' && Number.isFinite(duration) && duration >= 0) {
    return duration
  }
  return VARIANT_DURATIONS[resolveVariant(variant)] ?? 600
}

export function prefersReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) {
    return false
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function hasIntersectionObserver() {
  return typeof window !== 'undefined' && typeof window.IntersectionObserver === 'function'
}

// Shared IntersectionObserver pool keyed by (threshold, rootMargin).
// Avoids creating one observer instance per animated element on the page.
const observerPools = new Map()

function getPoolKey(threshold, rootMargin) {
  const normalizedThreshold = Array.isArray(threshold)
    ? threshold.join(',')
    : String(threshold)
  return `${normalizedThreshold}|${rootMargin}`
}

function observeElement(element, threshold, rootMargin, callback) {
  const key = getPoolKey(threshold, rootMargin)
  let pool = observerPools.get(key)

  if (!pool) {
    const callbacks = new Map()
    const observer = new window.IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const cb = callbacks.get(entry.target)
          if (cb) {
            cb(entry)
          }
        })
      },
      { threshold, rootMargin }
    )
    pool = { observer, callbacks }
    observerPools.set(key, pool)
  }

  pool.callbacks.set(element, callback)
  pool.observer.observe(element)

  return () => {
    const activePool = observerPools.get(key)
    if (!activePool) return
    activePool.callbacks.delete(element)
    activePool.observer.unobserve(element)
    if (activePool.callbacks.size === 0) {
      activePool.observer.disconnect()
      observerPools.delete(key)
    }
  }
}

/**
 * Shared viewport visibility hook powered by pooled IntersectionObservers.
 * Always falls back to visible (true) when disabled, when reduced motion is
 * active, or when IntersectionObserver is unavailable.
 */
export function useInView({
  threshold = REVEAL_DEFAULTS.threshold,
  rootMargin = REVEAL_DEFAULTS.rootMargin,
  once = REVEAL_DEFAULTS.once,
  disabled = REVEAL_DEFAULTS.disabled,
} = {}) {
  const ref = useRef(null)
  const [inView, setInView] = useState(() => {
    return disabled || prefersReducedMotion() || !hasIntersectionObserver()
  })

  useEffect(() => {
    const shouldBypass = disabled || !hasIntersectionObserver()
    if (shouldBypass) {
      return undefined
    }

    const mediaQuery =
      typeof window !== 'undefined' && window.matchMedia
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null

    if (mediaQuery?.matches) {
      return undefined
    }

    const node = ref.current
    if (!node) {
      return undefined
    }

    let unobserve = null
    let hasRevealed = false

    const stopObserving = () => {
      if (unobserve) {
        unobserve()
        unobserve = null
      }
    }

    unobserve = observeElement(node, threshold, rootMargin, (entry) => {
      if (entry.isIntersecting) {
        hasRevealed = true
        setInView(true)
        if (once) {
          stopObserving()
        }
      } else if (!once && hasRevealed) {
        setInView(false)
      }
    })

    const handleMotionChange = (event) => {
      if (event.matches) {
        setInView(true)
        stopObserving()
      }
    }

    if (mediaQuery?.addEventListener) {
      mediaQuery.addEventListener('change', handleMotionChange)
    }

    return () => {
      stopObserving()
      if (mediaQuery?.removeEventListener) {
        mediaQuery.removeEventListener('change', handleMotionChange)
      }
    }
  }, [threshold, rootMargin, once, disabled])

  const isVisible =
    disabled || prefersReducedMotion() || !hasIntersectionObserver()
      ? true
      : inView

  return [ref, isVisible]
}
