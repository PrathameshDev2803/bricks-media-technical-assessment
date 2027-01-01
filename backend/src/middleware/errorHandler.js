export function notFoundHandler(_req, res) {
  res.status(404).json({
    success: false,
    message: 'Requested endpoint was not found.',
  })
}

export function errorHandler(err, _req, res, _next) {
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

  // Never log complete personal data or expose SQL / stack traces to clients
  const summary = err?.code || err?.name || 'INTERNAL_ERROR'
  if (process.env.NODE_ENV !== 'test') {
    console.error(`[api] Request failed (${summary}):`, err?.message || 'Error')
  }

  return res.status(500).json({
    success: false,
    message: 'Unable to process your enquiry at this time.',
  })
}
