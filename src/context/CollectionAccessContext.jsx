import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { verifyCollectionAccess } from '../services/collectionApi.js'
import { CollectionAccessContext } from './collectionAccessStore.js'

const LEGACY_STORAGE_KEY = 'polka_collection_access_v1'

function purgeLegacyStoredToken() {
  try {
    window.localStorage.removeItem(LEGACY_STORAGE_KEY)
  } catch {
    // Ignore storage errors in restricted browsing modes
  }
}

export function CollectionAccessProvider({ children }) {
  const navigate = useNavigate()
  // Token is held strictly in React memory for the current tab session;
  // persistent authentication relies on the backend-issued HttpOnly cookie.
  const [inMemoryToken, setInMemoryToken] = useState('')
  const [hasAccess, setHasAccess] = useState(false)
  const [isVerifying, setIsVerifying] = useState(true)
  const [accessExpired, setAccessExpired] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const triggerRef = useRef(null)

  useEffect(() => {
    purgeLegacyStoredToken()

    const controller = new AbortController()
    let active = true

    verifyCollectionAccess('', { signal: controller.signal })
      .then((result) => {
        if (!active) return
        if (result.status === 'granted') {
          setHasAccess(true)
          setAccessExpired(false)
        } else if (result.status === 'expired') {
          setHasAccess(false)
          setAccessExpired(true)
        } else {
          setHasAccess(false)
          setAccessExpired(false)
        }
      })
      .finally(() => {
        if (active) setIsVerifying(false)
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [])

  const openModal = useCallback((triggerElement = null) => {
    if (triggerElement) {
      triggerRef.current = triggerElement
    }
    setIsModalOpen(true)
  }, [])

  const closeModal = useCallback(() => {
    setIsModalOpen(false)
    const el = triggerRef.current
    if (el && typeof el.focus === 'function') {
      window.requestAnimationFrame(() => {
        el.focus({ preventScroll: true })
      })
    }
  }, [])

  const requestCollectionAccess = useCallback(
    (event, targetPath = '/our-collection') => {
      if (event?.preventDefault) {
        event.preventDefault()
      }

      if (hasAccess) {
        navigate(targetPath)
        return true
      }

      openModal(event?.currentTarget || null)
      return false
    },
    [hasAccess, navigate, openModal],
  )

  const grantAccess = useCallback(
    ({ accessToken } = {}) => {
      // Only ever called after backend returns HTTP 201 with a signed access token
      purgeLegacyStoredToken()
      if (accessToken && typeof accessToken === 'string') {
        setInMemoryToken(accessToken)
      }
      setHasAccess(true)
      setAccessExpired(false)
      setIsVerifying(false)
      setIsModalOpen(false)
      navigate('/our-collection')
    },
    [navigate],
  )

  const revokeLocalAccess = useCallback(({ expired = false } = {}) => {
    purgeLegacyStoredToken()
    setInMemoryToken('')
    setHasAccess(false)
    setAccessExpired(Boolean(expired))
  }, [])

  const value = {
    hasAccess,
    isVerifying,
    accessExpired,
    inMemoryToken,
    isModalOpen,
    openModal,
    closeModal,
    requestCollectionAccess,
    grantAccess,
    revokeLocalAccess,
  }

  return (
    <CollectionAccessContext.Provider value={value}>
      {children}
    </CollectionAccessContext.Provider>
  )
}
