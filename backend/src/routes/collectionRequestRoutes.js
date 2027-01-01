import { Router } from 'express'
import {
  handleCreateCollectionRequest,
  handleVerifyCollectionAccess,
} from '../controllers/collectionRequestController.js'
import { collectionRateLimiter } from '../middleware/rateLimiter.js'

const router = Router()

router.post(
  '/collection-requests',
  collectionRateLimiter,
  handleCreateCollectionRequest,
)
router.get('/collection-requests/verify', handleVerifyCollectionAccess)

export default router
