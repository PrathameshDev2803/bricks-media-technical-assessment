import 'dotenv/config'
import { createApp } from './app.js'
import { closePool } from './config/database.js'

const parsedPort = Number.parseInt(process.env.PORT || '5000', 10)
const port = Number.isInteger(parsedPort) && parsedPort > 0 ? parsedPort : 5000
const host = process.env.HOST || '0.0.0.0'
const isProduction = process.env.NODE_ENV === 'production'

if (isProduction && !process.env.DATABASE_URL) {
  console.error(
    '[server] Missing required environment variable: DATABASE_URL must be configured in production.',
  )
  process.exit(1)
}

if (isProduction && !process.env.FRONTEND_URL && !process.env.CORS_ORIGIN) {
  console.warn(
    '[server] Warning: Neither FRONTEND_URL nor CORS_ORIGIN is set. Browser cross-origin requests will be blocked until a frontend origin is configured.',
  )
}

if (
  isProduction &&
  (!process.env.COLLECTION_ACCESS_SECRET ||
    process.env.COLLECTION_ACCESS_SECRET.length < 32)
) {
  console.error(
    '[server] Missing required environment variable: COLLECTION_ACCESS_SECRET must be configured (at least 32 random characters) in production.',
  )
  process.exit(1)
}

const app = createApp()

const server = app.listen(port, host, () => {
  console.log(
    `[server] Polka Collective API listening on http://${host}:${port}`,
  )
})

let isShuttingDown = false

async function shutdown(signal) {
  if (isShuttingDown) return
  isShuttingDown = true
  console.log(`[server] Received ${signal}, shutting down gracefully...`)

  const forceExitTimer = setTimeout(() => {
    console.error('[server] Graceful shutdown timed out, forcing exit.')
    process.exit(1)
  }, 10000)
  forceExitTimer.unref()

  server.close(async () => {
    await closePool()
    clearTimeout(forceExitTimer)
    process.exit(0)
  })
}

process.on('SIGINT', () => shutdown('SIGINT'))
process.on('SIGTERM', () => shutdown('SIGTERM'))
