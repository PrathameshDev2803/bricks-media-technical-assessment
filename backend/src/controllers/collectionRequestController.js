import { validateCollectionRequestBody } from '../validators/collectionRequestValidator.js'
import { createCollectionAccessRequest } from '../services/collectionRequestService.js'
import {
  signCollectionAccessToken,
  verifyCollectionAccessToken,
} from '../utils/accessToken.js'

export async function handleCreateCollectionRequest(req, res, next) {
  try {
    const validation = validateCollectionRequestBody(req.body)

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: validation.spam
          ? 'Unable to process your request at this time.'
          : 'Please correct the highlighted fields.',
        errors: validation.spam ? {} : validation.errors,
      })
    }

    const saved = await createCollectionAccessRequest(validation.data)
    const accessToken = signCollectionAccessToken({ requestId: saved.id })

    return res.status(201).json({
      success: true,
      message: 'Registration confirmed. Opening our curated catalogue...',
      data: {
        id: saved.id,
        submissionType: saved.submission_type,
        status: saved.status,
        createdAt: saved.created_at,
        accessToken,
      },
    })
  } catch (error) {
    return next(error)
  }
}

export function handleVerifyCollectionAccess(req, res) {
  const authHeader = req.get('authorization') || ''
  const match = /^Bearer\s+(.+)$/i.exec(authHeader)
  const token = match ? match[1] : ''

  if (!token) {
    return res.status(401).json({
      success: false,
      granted: false,
      message: 'Catalogue access token is required.',
    })
  }

  const verification = verifyCollectionAccessToken(token)
  if (!verification.valid) {
    return res.status(401).json({
      success: false,
      granted: false,
      message: 'Catalogue access could not be verified. Please register again.',
    })
  }

  return res.status(200).json({
    success: true,
    granted: true,
  })
}
