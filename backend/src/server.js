import 'dotenv/config'
import { createApp } from './app.js'
import { closePool } from './config/database.js'

const port = Number.parseInt(process.env.PORT || '5000', 10)
const app = createApp()

const server = app.listen(port, () => {
  console.log(`[server] Polka Collective API listening on port ${port}`)
})

async function shutdown(signal) {
  console.log(`[server] Received ${signal}, shutting down gracefully...`)
  server.close(async () => {
    await closePool()
    process.exit(0)
  })
}

process.on('SIGINT', () => shutdown('SIGINT'))
process.on('SIGTERM', () => shutdown('SIGTERM'))
