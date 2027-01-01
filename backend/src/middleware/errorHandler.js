export function notFoundHandler(_req, res) {
  res.status(404).json({
    success: false,
    message: 'Requested endpoint was not found.',
  })
}

export function errorHandler(err, _req, res, next) {
  if (res.headersSent) {
    return next(err)
  }

  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON request payload.',
      errors: {},
    })
  }

  if (err?.type === 'entity.too.large') {
    return res.status(413).json({
      success: false,
      message: 'Request payload is too large.',
      errors: {},
    })
  }

  if (err?.code === 'CORS_ORIGIN_DENIED') {
    return res.status(403).json({
      success: false,
      message: 'Origin is not allowed by CORS policy.',
    })
  }

  // Never log complete personal data or raw SQL error messages (may echo user input / CRLF)
  const summary = err?.code || err?.name || 'INTERNAL_ERROR'
  if (process.env.NODE_ENV === 'production') {
    console.error(`[api] Request failed (${summary})`)
  } else if (process.env.NODE_ENV !== 'test') {
    console.error(`[api] Request failed (${summary})`)
  }

  return res.status(500).json({
    success: false,
    message: 'Unable to process your enquiry at this time.',
  })
}
