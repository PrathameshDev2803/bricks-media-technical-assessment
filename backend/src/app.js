import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import enquiryRoutes from './routes/enquiryRoutes.js'
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js'

function parseAllowedOrigins() {
  const configured = process.env.CORS_ORIGIN
  if (!configured) {
    return ['http://localhost:5173', 'http://127.0.0.1:5173']
  }
  return configured
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)
}

export function createApp() {
  const app = express()
  const allowedOrigins = parseAllowedOrigins()

  app.disable('x-powered-by')
  app.use(helmet())
  app.use(
    cors({
      origin(origin, callback) {
        // Allow same-origin / curl / server-to-server requests without Origin header
        if (!origin || allowedOrigins.includes(origin)) {
          return callback(null, true)
        }
        return callback(new Error('Not allowed by CORS'))
      },
      methods: ['GET', 'POST', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Accept'],
    }),
  )

  app.use(express.json({ limit: '16kb' }))

  app.get('/api/health', (_req, res) => {
    res.status(200).json({ status: 'ok' })
  })

  app.use('/api', enquiryRoutes)

  app.use(notFoundHandler)
  app.use(errorHandler)

  return app
}

export default createApp
