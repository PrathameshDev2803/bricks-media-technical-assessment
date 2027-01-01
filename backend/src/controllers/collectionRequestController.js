import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { validateCollectionRequestBody } from '../validators/collectionRequestValidator.js'
import { createCollectionAccessRequest } from '../services/collectionRequestService.js'
import {
  buildClearCollectionCookieHeader,
  buildCollectionCookieHeader,
  getCollectionAccessCookie,
  resolveSigningSecret,
  signCollectionAccessToken,
  verifyCollectionAccessToken,
} from '../utils/accessToken.js'

const __dirname = dirname(fileURLToPath(import.meta.url))
const DEFAULT_CATALOGUE_PDF_PATH = resolve(
  __dirname,
  '../../private/polka_collective_catalog.pdf',
)

function getCataloguePdfPath() {
  const configured = process.env.CATALOGUE_PDF_PATH
  return configured && configured.trim()
    ? resolve(configured.trim())
    : DEFAULT_CATALOGUE_PDF_PATH
}

function extractCollectionToken(req) {
  const cookieToken = getCollectionAccessCookie(req)
  const authHeader = req.get('authorization') || ''
  const match = /^Bearer\s+(.+)$/i.exec(authHeader)
  const bearerToken = match ? match[1].trim() : ''

  return {
    token: cookieToken || bearerToken,
    fromCookie: Boolean(cookieToken),
  }
}

function rejectUnauthorised(res, { fromCookie, reason }) {
  if (fromCookie) {
    res.setHeader('Set-Cookie', buildClearCollectionCookieHeader())
  }
  const isExpired = reason === 'expired'
  return res.status(401).json({
    success: false,
    granted: false,
    expired: isExpired,
    code: isExpired ? 'TOKEN_EXPIRED' : 'TOKEN_INVALID',
    message: isExpired
      ? 'Your catalogue access has expired. Please submit your details again to continue viewing.'
      : 'Catalogue access could not be verified. Please submit the access request form.',
  })
}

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

    // Fail before inserting PII into PostgreSQL if the signing secret is missing in production
    resolveSigningSecret()

    const saved = await createCollectionAccessRequest(validation.data)
    const accessToken = signCollectionAccessToken({ requestId: saved.id })

    // Set HttpOnly cookie so the browser can authenticate /verify and /catalogue.pdf
    // without persisting the token in localStorage.
    res.setHeader('Set-Cookie', buildCollectionCookieHeader(accessToken))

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
  const { token, fromCookie } = extractCollectionToken(req)

  if (!token) {
    return res.status(401).json({
      success: false,
      granted: false,
      expired: false,
      code: 'TOKEN_MISSING',
      message: 'Catalogue access token is required.',
    })
  }

  const verification = verifyCollectionAccessToken(token)
  if (!verification.valid) {
    return rejectUnauthorised(res, {
      fromCookie,
      reason: verification.reason,
    })
  }

  return res.status(200).json({
    success: true,
    granted: true,
  })
}

/**
 * Protected read-only streaming endpoint for the Polka Collective catalogue PDF.
 * Validates the signed collection access token (HttpOnly cookie or Bearer header),
 * enforces private no-store caching, never exposes the physical storage path, and
 * supports HTTP byte-range requests (206 Partial Content).
 */
export async function handleGetCataloguePdf(req, res, next) {
  const { token, fromCookie } = extractCollectionToken(req)

  if (!token) {
    return res.status(401).json({
      success: false,
      granted: false,
      expired: false,
      code: 'TOKEN_MISSING',
      message: 'Catalogue access is required to view this document.',
    })
  }

  const verification = verifyCollectionAccessToken(token)
  if (!verification.valid) {
    return rejectUnauthorised(res, {
      fromCookie,
      reason: verification.reason,
    })
  }

  const pdfPath = getCataloguePdfPath()
  let fileInfo
  try {
    fileInfo = await stat(pdfPath)
    if (!fileInfo.isFile()) {
      throw Object.assign(new Error('Catalogue unavailable'), { code: 'ENOENT' })
    }
  } catch (error) {
    if (error?.code === 'ENOENT' || error?.code === 'ENOTDIR') {
      return res.status(404).json({
        success: false,
        message: 'The catalogue is temporarily unavailable. Please try again later.',
      })
    }
    return next(error)
  }

  const totalSize = fileInfo.size
  res.setHeader('Content-Type', 'application/pdf')
  res.setHeader(
    'Content-Disposition',
    'inline; filename="polka-collective-catalogue.pdf"',
  )
  res.setHeader('Cache-Control', 'private, no-store, no-cache, must-revalidate')
  res.setHeader('Pragma', 'no-cache')
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('Accept-Ranges', 'bytes')
  res.setHeader('Vary', 'Cookie, Authorization, Origin')

  const rangeHeader = req.get('range')
  if (rangeHeader) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader.trim())
    if (!match || (match[1] === '' && match[2] === '')) {
      res.setHeader('Content-Range', `bytes */${totalSize}`)
      return res.status(416).end()
    }

    let start
    let end
    if (match[1] === '') {
      const suffixLength = Number.parseInt(match[2], 10)
      if (!Number.isFinite(suffixLength) || suffixLength <= 0) {
        res.setHeader('Content-Range', `bytes */${totalSize}`)
        return res.status(416).end()
      }
      start = Math.max(totalSize - suffixLength, 0)
      end = totalSize - 1
    } else {
      start = Number.parseInt(match[1], 10)
      end = match[2] === '' ? totalSize - 1 : Number.parseInt(match[2], 10)
    }

    if (
      !Number.isInteger(start) ||
      !Number.isInteger(end) ||
      start < 0 ||
      end < start ||
      start >= totalSize
    ) {
      res.setHeader('Content-Range', `bytes */${totalSize}`)
      return res.status(416).end()
    }

    end = Math.min(end, totalSize - 1)
    res.status(206)
    res.setHeader('Content-Range', `bytes ${start}-${end}/${totalSize}`)
    res.setHeader('Content-Length', String(end - start + 1))

    const partialStream = createReadStream(pdfPath, { start, end })
    partialStream.on('error', (err) => {
      if (!res.headersSent) next(err)
      else res.destroy(err)
    })
    return partialStream.pipe(res)
  }

  res.status(200)
  res.setHeader('Content-Length', String(totalSize))
  const fullStream = createReadStream(pdfPath)
  fullStream.on('error', (err) => {
    if (!res.headersSent) next(err)
    else res.destroy(err)
  })
  return fullStream.pipe(res)
}
