import { Router } from 'express'
import { handleCreateEnquiry } from '../controllers/enquiryController.js'
import { enquiryRateLimiter } from '../middleware/rateLimiter.js'

const router = Router()

router.post('/enquiries', enquiryRateLimiter, handleCreateEnquiry)

export default router
