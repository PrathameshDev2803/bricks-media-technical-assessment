import { Router } from 'express'
import {
  createRequireAdminCsrf,
  requireAdminAuth,
} from '../middleware/adminAuth.js'
import { adminLoginRateLimiter } from '../middleware/rateLimiter.js'
import {
  handleAdminLogin,
  handleAdminLogout,
  handleAdminMe,
  handleChangePassword,
  handleDashboardStats,
  handleGetCatalogueAccess,
  handleGetEnquiry,
  handleListCatalogueAccess,
  handleListEnquiries,
  handleRecentActivity,
  handleRecentSubmissions,
  handleSubmissionsOverTime,
  handleUpdateEnquiryStatus,
} from '../controllers/adminController.js'

export function createAdminRoutes(getAllowedOrigins) {
  const router = Router()
  const requireAdminCsrf = createRequireAdminCsrf(getAllowedOrigins)

  // Public admin auth route (rate-limited)
  router.post('/login', adminLoginRateLimiter, handleAdminLogin)

  // All routes below require a verified active session in PostgreSQL
  router.use(requireAdminAuth)
  // Cookie-authenticated state-changing requests require strict Origin + custom CSRF header
  router.use(requireAdminCsrf)

  router.post('/logout', handleAdminLogout)
  router.get('/me', handleAdminMe)
  router.put('/change-password', handleChangePassword)

  router.get('/dashboard/stats', handleDashboardStats)
  router.get('/dashboard/submissions-over-time', handleSubmissionsOverTime)
  router.get('/dashboard/recent-submissions', handleRecentSubmissions)
  router.get('/dashboard/recent-activity', handleRecentActivity)

  router.get('/enquiries', handleListEnquiries)
  router.get('/enquiries/:id', handleGetEnquiry)
  router.patch('/enquiries/:id/status', handleUpdateEnquiryStatus)

  router.get('/catalogue-access', handleListCatalogueAccess)
  router.get('/catalogue-access/:id', handleGetCatalogueAccess)

  return router
}

export default createAdminRoutes
