import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react'
import { useNavigate } from 'react-router-dom'
import { verifyCollectionAccess } from '../services/collectionApi.js'
import { CollectionAccessContext } from './collectionAccessStore.js'

const STORAGE_KEY = 'polka_collection_access_v1'

function readStoredAccess() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (
      !parsed ||
      typeof parsed.accessToken !== 'string' ||
      !parsed.accessToken.trim()
    ) {
      window.localStorage.removeItem(STORAGE_KEY)
      return null
    }
    return parsed
  } catch {
    try {
      window.localStorage.removeItem(STORAGE_KEY)
    } catch {
      // Ignore storage access errors (private browsing restrictions)
    }
    return null
  }
}

function writeStoredAccess(record) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(record))
  } catch {
    // Keep in-memory access valid for this session even if storage is blocked
  }
}

function clearStoredAccess() {
  try {
    window.localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Ignore storage access errors
  }
}

export function CollectionAccessProvider({ children }) {
  const navigate = useNavigate()
  const [storedRecord, setStoredRecord] = useState(() => readStoredAccess())
  const [hasAccess, setHasAccess] = useState(() => Boolean(storedRecord))
  const [isVerifying, setIsVerifying] = useState(() => Boolean(storedRecord))
  const [isModalOpen, setIsModalOpen] = useState(false)
  const triggerRef = useRef(null)

  // Verify any persisted token with the backend on initial mount
  useEffect(() => {
    if (!storedRecord?.accessToken) {
      return undefined
    }

    const controller = new AbortController()
    let active = true

    verifyCollectionAccess(storedRecord.accessToken, {
      signal: controller.signal,
    }).then((result) => {
      if (!active) return
      if (result === 'granted') {
        setHasAccess(true)
      } else if (result === 'denied') {
        clearStoredAccess()
        setStoredRecord(null)
        setHasAccess(false)
      }
      // On 'offline', preserve local indicator until server is reachable again
      setIsVerifying(false)
    })

    return () => {
      active = false
      controller.abort()
    }
  }, [storedRecord])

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
      if (hasAccess) {
        if (event?.preventDefault) {
          event.preventDefault()
        }
        navigate(targetPath)
        return true
      }

      if (event?.preventDefault) {
        event.preventDefault()
      }
      openModal(event?.currentTarget || null)
      return false
    },
    [hasAccess, navigate, openModal],
  )

  const grantAccess = useCallback(
    ({ accessToken, requestId }) => {
      const record = {
        accessToken,
        requestId: requestId || null,
        registeredAt: new Date().toISOString(),
      }
      writeStoredAccess(record)
      setStoredRecord(record)
      setHasAccess(true)
      setIsVerifying(false)
      setIsModalOpen(false)
      navigate('/our-collection')
    },
    [navigate],
  )

  const value = {
    hasAccess,
    isVerifying,
    isModalOpen,
    openModal,
    closeModal,
    requestCollectionAccess,
    grantAccess,
  }

  return (
    <CollectionAccessContext.Provider value={value}>
      {children}
    </CollectionAccessContext.Provider>
  )
}
