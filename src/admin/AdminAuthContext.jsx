import { useCallback, useEffect, useState } from 'react'
import {
  adminLogin,
  adminLogout,
  adminMe,
  fetchDashboardStats,
} from '../services/adminApi.js'
import { AdminAuthContext } from './adminAuthStore.js'

export function AdminAuthProvider({ children }) {
  const [admin, setAdmin] = useState(null)
  const [isChecking, setIsChecking] = useState(true)
  const [sidebarCounts, setSidebarCounts] = useState({
    enquiries: 0,
    catalogueAccess: 0,
  })

  const refreshSidebarCounts = useCallback(async () => {
    try {
      const res = await fetchDashboardStats('30d')
      if (res?.data?.sidebarCounts) {
        setSidebarCounts(res.data.sidebarCounts)
      }
    } catch {
      // Ignore silent badge refresh failures
    }
  }, [])

  // Check active HttpOnly cookie session on mount (no tokens stored in localStorage)
  useEffect(() => {
    const controller = new AbortController()
    let active = true

    adminMe(controller.signal)
      .then((res) => {
        if (!active) return
        setAdmin(res.data)
        refreshSidebarCounts()
      })
      .catch((error) => {
        if (!active || error?.name === 'AbortError') return
        setAdmin(null)
      })
      .finally(() => {
        if (active) setIsChecking(false)
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [refreshSidebarCounts])

  const login = useCallback(
    async ({ email, password }) => {
      const res = await adminLogin({ email, password })
      const { admin: adminData } = res.data
      setAdmin(adminData)
      setIsChecking(false)
      refreshSidebarCounts()
      return adminData
    },
    [refreshSidebarCounts],
  )

  const logout = useCallback(async () => {
    try {
      await adminLogout()
    } catch {
      // Always clear local state even if server revocation fails due to network
    } finally {
      setAdmin(null)
      setSidebarCounts({ enquiries: 0, catalogueAccess: 0 })
    }
  }, [])

  const value = {
    admin,
    isAuthenticated: Boolean(admin),
    isChecking,
    sidebarCounts,
    refreshSidebarCounts,
    login,
    logout,
  }

  return (
    <AdminAuthContext.Provider value={value}>
      {children}
    </AdminAuthContext.Provider>
  )
}
