import { Router } from 'express'
import {
  handleCreateCollectionRequest,
  handleGetCataloguePdf,
  handleVerifyCollectionAccess,
} from '../controllers/collectionRequestController.js'
import { noStoreHeaders } from '../middleware/adminAuth.js'
import {
  collectionPdfRateLimiter,
  collectionRateLimiter,
  collectionVerifyRateLimiter,
} from '../middleware/rateLimiter.js'

const router = Router()

router.post(
  '/collection-requests',
  collectionRateLimiter,
  handleCreateCollectionRequest,
)
router.get(
  '/collection-requests/verify',
  noStoreHeaders,
  collectionVerifyRateLimiter,
  handleVerifyCollectionAccess,
)
router.get(
  '/collection-requests/catalogue.pdf',
  noStoreHeaders,
  collectionPdfRateLimiter,
  handleGetCataloguePdf,
)

export default router
