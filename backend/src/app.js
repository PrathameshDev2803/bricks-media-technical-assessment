import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import enquiryRoutes from './routes/enquiryRoutes.js'
import collectionRequestRoutes from './routes/collectionRequestRoutes.js'
import { createAdminRoutes } from './routes/adminRoutes.js'
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js'

const DEV_ORIGINS = ['http://localhost:5173', 'http://127.0.0.1:5173']

const PRODUCTION_ORIGINS = [
  'https://bricksmedia.prathameshjadhav.com',
  'https://bricks-media-technical-assessment.vercel.app',
]

function normaliseOrigin(origin) {
  return origin
    .trim()
    .replace(/^['"]+|['"]+$/g, '')
    .replace(/\/+$/, '')
    .toLowerCase()
}

export function getAllowedOrigins() {
  const isProduction = process.env.NODE_ENV === 'production'
  const rawList = [process.env.FRONTEND_URL, process.env.CORS_ORIGIN]
    .filter(Boolean)
    .join(',')

  const configured = rawList
    .split(',')
    .map(normaliseOrigin)
    // Never allow unrestricted wildcard origins in production
    .filter((origin) => origin && origin !== '*')

  if (isProduction) {
    return Array.from(new Set([...PRODUCTION_ORIGINS, ...configured]))
  }

  return Array.from(
    new Set([...PRODUCTION_ORIGINS, ...configured, ...DEV_ORIGINS]),
  )
}

export function createApp() {
  const app = express()
  const allowedOrigins = getAllowedOrigins()

  const corsOptions = {
    origin(origin, callback) {
      // Allow same-origin / curl / Render health check requests without Origin header
      if (!origin) {
        return callback(null, true)
      }
      const cleaned = normaliseOrigin(origin)
      if (allowedOrigins.includes(cleaned)) {
        return callback(null, true)
      }
      const corsError = new Error('Origin is not allowed by CORS policy.')
      corsError.status = 403
      corsError.code = 'CORS_ORIGIN_DENIED'
      return callback(corsError)
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'OPTIONS'],
    allowedHeaders: [
      'Content-Type',
      'Accept',
      'Authorization',
      'X-Polka-Admin-CSRF',
    ],
    credentials: true,
    optionsSuccessStatus: 204,
  }

  // Trust Render's reverse proxy so express-rate-limit uses the real client IP
  app.set('trust proxy', 1)
  app.disable('x-powered-by')
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  )
  app.use(cors(corsOptions))
  app.options('*', cors(corsOptions))

  app.use(express.json({ limit: '16kb' }))

  app.get('/api/health', (_req, res) => {
    res.status(200).json({ status: 'ok' })
  })

  app.use('/api', enquiryRoutes)
  app.use('/api', collectionRequestRoutes)
  app.use('/api/admin', createAdminRoutes(getAllowedOrigins))

  app.use(notFoundHandler)
  app.use(errorHandler)

  return app
}

export default createApp
